from __future__ import annotations

import json
import logging
import os
from enum import Enum
from typing import TypeVar

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from groq import AsyncGroq
from pydantic import BaseModel, ConfigDict, Field, ValidationError

load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Orbit Adaptive Interview API", version="3.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5175",
        "http://127.0.0.1:5175",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class InterviewCategory(str, Enum):
    technical = "Technical"
    hr = "HR"


class Difficulty(str, Enum):
    beginner = "Beginner"
    intermediate = "Intermediate"
    advanced = "Advanced"


class CriterionHistory(StrictModel):
    name: str = Field(min_length=2, max_length=50)
    score: int = Field(ge=0, le=10)


class PriorPerformance(StrictModel):
    score_out_of_10: int = Field(ge=0, le=10)
    criteria: list[CriterionHistory] = Field(min_length=3, max_length=3)
    strengths: list[str] = Field(min_length=1, max_length=4)
    improvements: list[str] = Field(min_length=1, max_length=4)


class PracticeInput(StrictModel):
    category: InterviewCategory
    difficulty: Difficulty
    topic: str = Field(min_length=2, max_length=120)


class GenerateQuestionInput(PracticeInput):
    previous_performance: PriorPerformance | None = None


class GeneratedQuestion(StrictModel):
    question: str = Field(min_length=10, max_length=1800)
    focus_note: str = Field(min_length=5, max_length=300)


class QuestionResponse(PracticeInput, GeneratedQuestion):
    adapted_from_previous: bool


class EvaluationInput(PracticeInput):
    question: str = Field(min_length=10, max_length=1800)
    answer: str = Field(min_length=10, max_length=10000)


class DimensionReview(StrictModel):
    score: int = Field(ge=0, le=10)
    rationale: str = Field(min_length=5, max_length=500)


class EvaluationDetails(StrictModel):
    correctness: DimensionReview
    clarity: DimensionReview
    completeness: DimensionReview
    strengths: list[str] = Field(min_length=2, max_length=4)
    improvements: list[str] = Field(min_length=2, max_length=4)
    encouragement: str = Field(min_length=5, max_length=240)


class EvaluationResponse(EvaluationDetails):
    score_out_of_10: int = Field(ge=0, le=10)


T = TypeVar("T", bound=StrictModel)


def groq_client() -> AsyncGroq:
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key or api_key == "your_groq_api_key_here":
        raise HTTPException(
            status_code=503,
            detail="AI is not configured. Add GROQ_API_KEY to version-3/backend/.env and restart the API.",
        )
    return AsyncGroq(api_key=api_key)


async def generate_structured(system_prompt: str, user_prompt: str, response_type: type[T]) -> T:
    client = groq_client()
    try:
        completion = await client.chat.completions.create(
            model=os.getenv("GROQ_MODEL", "openai/gpt-oss-20b"),
            max_tokens=1500,
            response_format={
                "type": "json_schema",
                "json_schema": {
                    "name": response_type.__name__.lower(),
                    "strict": True,
                    "schema": response_type.model_json_schema(),
                },
            },
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        )
        content = completion.choices[0].message.content
        if not content:
            raise ValueError("The AI returned an empty response.")
        return response_type.model_validate(json.loads(content))
    except HTTPException:
        raise
    except (json.JSONDecodeError, ValidationError, ValueError) as exc:
        logger.warning("Groq returned invalid structured output: %s", exc)
        raise HTTPException(status_code=502, detail="The AI returned an unexpected response. Please try again.") from exc
    except Exception as exc:
        logger.exception("Groq request failed")
        raise HTTPException(status_code=502, detail="The AI service is temporarily unavailable. Please try again.") from exc
    finally:
        await client.close()


def interviewer_role(category: InterviewCategory) -> str:
    if category == InterviewCategory.technical:
        return (
            "You are a senior technical interviewer and a supportive coach. Evaluate technical answers for "
            "factual correctness, sound reasoning, relevant examples, and awareness of important constraints. "
            "Do not penalize a student for not using a specific implementation unless the question requires it."
        )
    return (
        "You are an experienced HR interviewer and a supportive behavioral coach. Evaluate whether the story "
        "answers the prompt, shows the student's own actions, gives a credible outcome, and demonstrates reflection. "
        "Treat accuracy as relevance and internal consistency; never presume personal details or ask for invented metrics."
    )


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "orbit-interview-api", "version": "3.0.0"}


@app.post("/api/questions/generate", response_model=QuestionResponse)
async def generate_question(request: GenerateQuestionInput) -> QuestionResponse:
    role = interviewer_role(request.category)
    previous = request.previous_performance
    if previous:
        prompt = (
            "Generate one concise follow-up question adapted to the previous performance. Keep the selected "
            "category, difficulty, and topic. Build on a demonstrated strength while targeting only the single "
            "highest-priority improvement. Do not repeat the prior question or combine a checklist of unrelated "
            "tasks into one question; keep it answerable in 2-3 minutes. The focus_note should briefly identify "
            "the one feedback point this follow-up targets."
        )
        history = (
            f"Previous overall score: {previous.score_out_of_10}/10\n"
            f"Previous dimension scores: {json.dumps([item.model_dump() for item in previous.criteria])}\n"
            f"Strengths: {json.dumps(previous.strengths)}\n"
            f"Priority improvements: {json.dumps(previous.improvements)}"
        )
    else:
        prompt = (
            "Generate one original, focused, realistic interview question based on the selected category, "
            "difficulty, and topic. It should be answerable in a few minutes. The focus_note should briefly "
            "say what skill this question will help the student practice."
        )
        history = "No previous performance is available; this is the first question."

    generated = await generate_structured(
        f"{role} Return a JSON object with exactly two keys: question and focus_note. "
        f"Do not include an answer, hints, scoring, or other keys. {prompt}",
        f"Category: {request.category.value}\nDifficulty: {request.difficulty.value}\n"
        f"Topic: {request.topic}\nPrevious performance:\n{history}",
        GeneratedQuestion,
    )
    return QuestionResponse(
        category=request.category,
        difficulty=request.difficulty,
        topic=request.topic,
        adapted_from_previous=previous is not None,
        **generated.model_dump(),
    )


@app.post("/api/answers/evaluate", response_model=EvaluationResponse)
async def evaluate_answer(request: EvaluationInput) -> EvaluationResponse:
    role = interviewer_role(request.category)
    if request.category == InterviewCategory.technical:
        correctness = "technical factual and conceptual correctness"
    else:
        correctness = "relevance and internal consistency with the HR prompt (do not judge a personal story as objectively verifiable)"
    details = await generate_structured(
        f"{role} Evaluate only the submitted answer, not the student's potential. {correctness.capitalize()} "
        "is the correctness dimension. Score correctness, clarity, and completeness independently from 0 to 10. "
        "SCORING ANCHORS: 0-2 = mostly incorrect, unclear, or missing; 3-4 = major gaps; 5-6 = partly effective "
        "with notable omissions; 7-8 = strong, relevant, and well explained with minor gaps; 9-10 = accurate, "
        "clear, and complete with convincing supporting detail. Be conservative and evidence-based; a short answer "
        "is not automatically weak, and verbosity earns no extra points. Each rationale must reference evidence or "
        "a specific missing element from the answer. Give 2-4 specific strengths and 2-4 practical improvements. "
        "Never fabricate experience, outcomes, or metrics; suggestions must invite honest, concrete examples. "
        "Return only the exact JSON fields in the provided schema.",
        f"Category: {request.category.value}\nDifficulty: {request.difficulty.value}\nTopic: {request.topic}\n"
        f"Question: {request.question}\nStudent's answer:\n{request.answer}",
        EvaluationDetails,
    )
    total = details.correctness.score + details.clarity.score + details.completeness.score
    overall = (total + 1) // 3
    return EvaluationResponse(score_out_of_10=overall, **details.model_dump())
