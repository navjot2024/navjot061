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
from pydantic import BaseModel, Field, ValidationError

load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Interview Coach API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class Difficulty(str, Enum):
    beginner = "Beginner"
    intermediate = "Intermediate"
    advanced = "Advanced"


class PracticeInput(BaseModel):
    category: str = Field(min_length=2, max_length=80)
    difficulty: Difficulty
    topic: str = Field(min_length=2, max_length=120)


class QuestionResponse(PracticeInput):
    question: str


class GeneratedQuestion(BaseModel):
    question: str


class EvaluationInput(PracticeInput):
    question: str = Field(min_length=10, max_length=2000)
    answer: str = Field(min_length=10, max_length=10000)


class EvaluationResponse(BaseModel):
    score: int = Field(ge=0, le=100)
    summary: str
    strengths: list[str] = Field(min_length=1, max_length=5)
    improvements: list[str] = Field(min_length=1, max_length=5)
    sample_answer: str


T = TypeVar("T", bound=BaseModel)


def groq_client() -> AsyncGroq:
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key or api_key == "your_groq_api_key_here":
        raise HTTPException(
            status_code=503,
            detail="AI is not configured yet. Add your GROQ_API_KEY to version-1/backend/.env and restart the API.",
        )
    return AsyncGroq(api_key=api_key)


async def generate_json(system_prompt: str, user_prompt: str, response_type: type[T]) -> T:
    client = groq_client()
    try:
        completion = await client.chat.completions.create(
            model=os.getenv("GROQ_MODEL", "openai/gpt-oss-20b"),
            max_tokens=1200,
            response_format={"type": "json_object"},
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
        logger.warning("Groq returned an invalid structured response: %s", exc)
        raise HTTPException(status_code=502, detail="The AI returned an unexpected response. Please try again.") from exc
    except Exception as exc:
        logger.exception("Groq request failed")
        raise HTTPException(status_code=502, detail="The AI service could not complete the request. Please try again.") from exc
    finally:
        await client.close()


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "interview-coach-api"}


@app.post("/api/questions/generate", response_model=QuestionResponse)
async def generate_question(request: PracticeInput) -> QuestionResponse:
    response = await generate_json(
        "You are an expert interview coach. Return valid JSON with exactly one key: question. "
        "Write one original, clear, realistic interview question matched to the given category, "
        "difficulty, and topic. Do not include an answer or any extra keys.",
        f"Category: {request.category}\nDifficulty: {request.difficulty.value}\nTopic: {request.topic}",
        GeneratedQuestion,
    )
    return QuestionResponse(
        category=request.category,
        difficulty=request.difficulty,
        topic=request.topic,
        question=response.question,
    )


@app.post("/api/answers/evaluate", response_model=EvaluationResponse)
async def evaluate_answer(request: EvaluationInput) -> EvaluationResponse:
    return await generate_json(
        "You are a fair, supportive interview coach. Evaluate the student's answer against the question. "
        "Be specific and constructive; do not reward length alone. Score from 0 to 100. "
        "Return valid JSON with exactly these keys: score (integer), summary (string), strengths (array of 1-5 concise strings), "
        "improvements (array of 1-5 concise strings), sample_answer (string). The sample answer should be a concise, "
        "high-quality example, not a claim about the student's experience.",
        f"Category: {request.category}\nDifficulty: {request.difficulty.value}\nTopic: {request.topic}\n"
        f"Interview question: {request.question}\nStudent answer: {request.answer}",
        EvaluationResponse,
    )
