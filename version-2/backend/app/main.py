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

app = FastAPI(title="Interview Lab API", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class InterviewCategory(str, Enum):
    technical = "Technical"
    hr = "HR"


class Difficulty(str, Enum):
    beginner = "Beginner"
    intermediate = "Intermediate"
    advanced = "Advanced"


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class PracticeInput(StrictModel):
    category: InterviewCategory
    difficulty: Difficulty
    topic: str = Field(min_length=2, max_length=120)


class GeneratedQuestion(StrictModel):
    question: str = Field(min_length=10, max_length=2000)
    interviewer_intent: str = Field(min_length=5, max_length=400)
    suggested_time_minutes: int = Field(ge=1, le=30)


class QuestionResponse(PracticeInput, GeneratedQuestion):
    pass


class EvaluationInput(PracticeInput):
    question: str = Field(min_length=10, max_length=2000)
    interviewer_intent: str = Field(min_length=5, max_length=400)
    answer: str = Field(min_length=10, max_length=12000)


class CriterionScore(StrictModel):
    criterion: str
    score: int = Field(ge=0, le=100)
    rationale: str


class EvaluationResponse(StrictModel):
    overall_score: int = Field(ge=0, le=100)
    hiring_signal: str
    summary: str
    criteria: list[CriterionScore] = Field(min_length=4, max_length=6)
    strengths: list[str] = Field(min_length=2, max_length=5)
    improvements: list[str] = Field(min_length=2, max_length=5)
    suggested_structure: list[str] = Field(min_length=2, max_length=5)
    sample_answer: str
    follow_up_question: str


T = TypeVar("T", bound=StrictModel)


def groq_client() -> AsyncGroq:
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key or api_key == "your_groq_api_key_here":
        raise HTTPException(
            status_code=503,
            detail="AI is not configured. Add GROQ_API_KEY to version-2/backend/.env and restart the API.",
        )
    return AsyncGroq(api_key=api_key)


def experienced_interviewer_role(category: InterviewCategory) -> str:
    if category == InterviewCategory.technical:
        return (
            "You are a senior software engineering interviewer and a patient interview coach. "
            "Ask realistic questions and assess technical correctness, depth, problem decomposition, "
            "complexity awareness, edge cases, trade-offs, and the candidate's ability to explain clearly. "
            "Do not assume unstated code or requirements."
        )
    return (
        "You are an experienced HR interviewer and a supportive behavioral interview coach. "
        "Ask realistic questions and assess relevance, personal ownership, clarity of role, "
        "specific actions, measurable or observable outcomes, empathy, reflection, and communication. "
        "Recognize STAR (Situation, Task, Action, Result) without requiring rigid labels or fabricated metrics."
    )


async def generate_json(system_prompt: str, user_prompt: str, response_type: type[T]) -> T:
    client = groq_client()
    try:
        completion = await client.chat.completions.create(
            model=os.getenv("GROQ_MODEL", "openai/gpt-oss-20b"),
            max_tokens=1800,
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
        raise HTTPException(status_code=502, detail="The interviewer returned an unexpected response. Please try again.") from exc
    except Exception as exc:
        logger.exception("Groq request failed")
        raise HTTPException(status_code=502, detail="The AI interviewer is temporarily unavailable. Please try again.") from exc
    finally:
        await client.close()


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "interview-lab-api", "version": "2.0.0"}


@app.post("/api/questions/generate", response_model=QuestionResponse)
async def generate_question(request: PracticeInput) -> QuestionResponse:
    role = experienced_interviewer_role(request.category)
    generated = await generate_json(
        f"{role} Return a JSON object with exactly three keys: question, interviewer_intent, "
        "suggested_time_minutes. Generate one original, focused interview question appropriate to the "
        "category, difficulty, and topic. The intent should briefly say what a strong candidate would "
        "demonstrate; do not reveal a model answer. Keep question fair, concrete, and answerable.",
        f"Category: {request.category.value}\nDifficulty: {request.difficulty.value}\nTopic: {request.topic}",
        GeneratedQuestion,
    )
    return QuestionResponse(
        category=request.category,
        difficulty=request.difficulty,
        topic=request.topic,
        **generated.model_dump(),
    )


@app.post("/api/answers/evaluate", response_model=EvaluationResponse)
async def evaluate_answer(request: EvaluationInput) -> EvaluationResponse:
    role = experienced_interviewer_role(request.category)
    if request.category == InterviewCategory.technical:
        criteria = "technical correctness, reasoning and decomposition, depth and edge cases, trade-offs/complexity, clarity"
    else:
        criteria = "relevance to the prompt, ownership and specificity, STAR/story structure, impact and reflection, communication/empathy"
    return await generate_json(
        f"{role} Evaluate fairly and constructively, as if giving useful post-interview feedback. "
        "Do not infer experience or award points for verbosity. Judge only evidence in the student's answer. "
        "Avoid demanding invented metrics; invite honest, observable outcomes. Return a JSON object with exactly: "
        "overall_score (integer 0-100), hiring_signal (one of 'Strong signal', 'Promising', 'Needs more evidence'), "
        "summary (2-3 sentences), criteria (an array of objects; EVERY object must have exactly the keys "
        "criterion (string), score (integer 0-100), rationale (string). Example: "
        "[{\"criterion\":\"Reasoning\",\"score\":72,\"rationale\":\"You compared options but did not explain the final trade-off.\"}]. "
        "Include 5 criteria with this exact object structure; do not make criteria an object/map or use criterion names as keys. "
        "strengths (2-5 concise items), improvements (2-5 actionable items prioritized by impact), "
        "suggested_structure (2-5 short next-step cues tailored to this response), sample_answer (a concise example "
        "that does not invent the student's personal history), follow_up_question (one realistic interviewer follow-up). "
        "Use these evaluation criteria and score each 0-100: " + criteria + ". The overall score should reflect the answer as a whole.",
        f"Category: {request.category.value}\nDifficulty: {request.difficulty.value}\nTopic: {request.topic}\n"
        f"Question: {request.question}\nWhat the interviewer is assessing: {request.interviewer_intent}\n"
        f"Student answer:\n{request.answer}",
        EvaluationResponse,
    )
