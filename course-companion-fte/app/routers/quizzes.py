from __future__ import annotations

import json
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from pydantic import BaseModel

from app.database import get_session
from app.models.user import User
from app.models.quiz import Quiz, Question, QuizAttempt
from app.routers.auth import get_current_user
from app.services.quiz_service import get_quiz_for_chapter, submit_quiz

router = APIRouter()


class AnswerItem(BaseModel):
    question_id: int
    answer: str


class SubmitRequest(BaseModel):
    answers: list[AnswerItem]


@router.get("/{chapter_id}")
def get_quiz(
    chapter_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    quiz = get_quiz_for_chapter(chapter_id, current_user, session)
    questions = list(session.exec(select(Question).where(Question.quiz_id == quiz.id)).all())
    questions_public = []
    for q in questions:
        opts = json.loads(q.options) if q.options else None
        questions_public.append({
            "id": q.id,
            "question_text": q.question_text,
            "question_type": q.question_type,
            "options": opts
        })
    return {
        "success": True,
        "data": {
            "id": quiz.id, "chapter_id": quiz.chapter_id, "title": quiz.title,
            "pass_threshold": quiz.pass_threshold, "questions": questions_public
        },
        "message": None
    }


@router.post("/{chapter_id}/submit", status_code=201)
def submit_quiz_endpoint(
    chapter_id: int,
    req: SubmitRequest,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    answers = [{"question_id": a.question_id, "answer": a.answer} for a in req.answers]
    result = submit_quiz(chapter_id, current_user.id, answers, session)
    msg = f"Quiz submitted! You scored {result.score:.1f}% — {'PASSED!' if result.passed else 'Keep practicing!'}"
    return {"success": True, "data": result.model_dump(), "message": msg}


@router.get("/{chapter_id}/result/{attempt_id}")
def get_attempt(
    chapter_id: int,
    attempt_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    attempt = session.get(QuizAttempt, attempt_id)
    if not attempt:
        raise HTTPException(status_code=404, detail={
            "success": False, "error_code": "attempt_not_found",
            "message": "Quiz attempt not found.", "data": None
        })
    if attempt.user_id != current_user.id:
        raise HTTPException(status_code=403, detail={
            "success": False, "error_code": "forbidden",
            "message": "You do not have access to this attempt.", "data": None
        })
    return {
        "success": True,
        "data": {
            "attempt_id": attempt.id,
            "score": attempt.score,
            "passed": attempt.passed,
            "correct_count": attempt.correct_count,
            "total_questions": attempt.total_questions,
            "submitted_at": attempt.submitted_at.isoformat(),
            "results": json.loads(attempt.results_json)
        },
        "message": None
    }
