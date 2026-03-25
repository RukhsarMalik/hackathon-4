from __future__ import annotations

import json

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, field_validator
from sqlmodel import Session, select

from app.database import get_session
from app.dependencies import require_pro_tier
from app.models.user import User
from app.models.hybrid.llm_assessment import OpenQuestion, LLMAssessmentAttempt
from app.services.hybrid.llm_assessment_service import grade_assessment

router = APIRouter()


class SubmitAnswerBody(BaseModel):
    answer: str

    @field_validator("answer")
    @classmethod
    def validate_answer_length(cls, v: str) -> str:
        if len(v) < 50:
            raise ValueError("Answer must be at least 50 characters.")
        if len(v) > 2000:
            raise ValueError("Answer must be at most 2000 characters.")
        return v


class OpenQuestionPublic(BaseModel):
    """Excludes rubric and expected_concepts — never expose to students."""
    id: int
    chapter_id: int
    question_text: str
    max_points: int
    difficulty: str


@router.get("/{chapter_id}/questions")
def get_chapter_questions(
    chapter_id: int,
    current_user: User = Depends(require_pro_tier),
    db: Session = Depends(get_session),
):
    questions = db.exec(
        select(OpenQuestion).where(OpenQuestion.chapter_id == chapter_id)
    ).all()
    return {
        "success": True,
        "message": None,
        "data": [
            OpenQuestionPublic(
                id=q.id,
                chapter_id=q.chapter_id,
                question_text=q.question_text,
                max_points=q.max_points,
                difficulty=q.difficulty,
            ).model_dump()
            for q in questions
        ],
    }


@router.post("/{question_id}/submit")
def submit_answer(
    question_id: int,
    body: SubmitAnswerBody,
    current_user: User = Depends(require_pro_tier),
    db: Session = Depends(get_session),
):
    attempt = grade_assessment(question_id, body.answer, current_user.id, db)
    return {
        "success": True,
        "message": None,
        "data": _serialize_attempt(attempt),
    }


@router.get("/attempts/my")
def get_my_attempts(
    current_user: User = Depends(require_pro_tier),
    db: Session = Depends(get_session),
):
    attempts = db.exec(
        select(LLMAssessmentAttempt)
        .where(LLMAssessmentAttempt.user_id == current_user.id)
        .order_by(LLMAssessmentAttempt.submitted_at.desc())  # type: ignore[arg-type]
    ).all()
    return {
        "success": True,
        "message": None,
        "data": [_serialize_attempt(a) for a in attempts],
    }


@router.get("/attempts/{attempt_id}")
def get_attempt_detail(
    attempt_id: int,
    current_user: User = Depends(require_pro_tier),
    db: Session = Depends(get_session),
):
    attempt = db.get(LLMAssessmentAttempt, attempt_id)
    if attempt is None or attempt.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "success": False,
                "error_code": "attempt_not_found",
                "message": f"Assessment attempt {attempt_id} not found.",
                "data": None,
            },
        )
    return {"success": True, "message": None, "data": _serialize_attempt(attempt)}


def _serialize_attempt(attempt: LLMAssessmentAttempt) -> dict:
    return {
        "id": attempt.id,
        "user_id": attempt.user_id,
        "question_id": attempt.question_id,
        "submitted_at": attempt.submitted_at.isoformat(),
        "student_answer": attempt.student_answer,
        "score": attempt.score,
        "max_score": attempt.max_score,
        "percentage": attempt.percentage,
        "passed": attempt.passed,
        "strengths": json.loads(attempt.strengths),
        "improvements": json.loads(attempt.improvements),
        "missing_concepts": json.loads(attempt.missing_concepts),
        "detailed_feedback": attempt.detailed_feedback,
        "model_answer_hint": attempt.model_answer_hint,
        "tokens_used": attempt.tokens_used,
        "cost_usd": attempt.cost_usd,
        "model_used": attempt.model_used,
    }
