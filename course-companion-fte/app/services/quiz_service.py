from __future__ import annotations

import json
from fastapi import HTTPException
from sqlmodel import Session, select
from app.models.quiz import Quiz, Question, QuizAttempt, QuizResult, QuestionResult
from app.models.user import User
from app.services.access_service import can_access_chapter
from app.models.chapter import Chapter


def grade_answer(question: Question, submitted: str) -> bool:
    if question.question_type == "multiple_choice":
        return submitted.strip() == question.correct_answer.strip()
    elif question.question_type == "true_false":
        return submitted.strip().lower() == question.correct_answer.strip().lower()
    elif question.question_type == "fill_blank":
        normalized = submitted.strip().lower()
        if normalized == question.correct_answer.strip().lower():
            return True
        synonyms = json.loads(question.accepted_synonyms or "[]")
        return normalized in [s.lower() for s in synonyms]
    return False


def get_quiz_for_chapter(chapter_id: int, user: User, session: Session) -> Quiz:
    chapter = session.get(Chapter, chapter_id)
    if not chapter:
        raise HTTPException(status_code=404, detail={
            "success": False, "error_code": "chapter_not_found",
            "message": "Chapter not found.", "data": None
        })
    if not can_access_chapter(user, chapter):
        raise HTTPException(status_code=403, detail={
            "success": False, "error_code": "upgrade_required",
            "message": "This quiz requires a Premium subscription.", "data": None
        })
    quiz = session.exec(select(Quiz).where(Quiz.chapter_id == chapter_id)).first()
    if not quiz:
        raise HTTPException(status_code=404, detail={
            "success": False, "error_code": "quiz_not_found",
            "message": "No quiz found for this chapter.", "data": None
        })
    return quiz


def submit_quiz(chapter_id: int, user_id: int, answers: list[dict], session: Session) -> QuizResult:
    quiz = session.exec(select(Quiz).where(Quiz.chapter_id == chapter_id)).first()
    if not quiz:
        raise HTTPException(status_code=404, detail={
            "success": False, "error_code": "quiz_not_found",
            "message": "No quiz found.", "data": None
        })
    questions = list(session.exec(select(Question).where(Question.quiz_id == quiz.id)).all())
    answer_map = {a["question_id"]: a["answer"] for a in answers}
    results = []
    correct_count = 0
    for q in questions:
        submitted = answer_map.get(q.id, "")
        is_correct = grade_answer(q, submitted)
        if is_correct:
            correct_count += 1
        results.append(QuestionResult(
            question_id=q.id,
            is_correct=is_correct,
            correct_answer=q.correct_answer,
            explanation=q.explanation
        ))
    total = len(questions)
    score = (correct_count / total * 100) if total > 0 else 0.0
    passed = score >= quiz.pass_threshold
    results_json = json.dumps([r.model_dump() for r in results])
    attempt = QuizAttempt(
        quiz_id=quiz.id, user_id=user_id,
        score=score, passed=passed,
        correct_count=correct_count, total_questions=total,
        results_json=results_json
    )
    session.add(attempt)
    session.commit()
    session.refresh(attempt)
    return QuizResult(
        attempt_id=attempt.id, score=score, passed=passed,
        correct_count=correct_count, total_questions=total, results=results
    )
