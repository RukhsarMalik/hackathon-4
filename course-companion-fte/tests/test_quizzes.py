from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, select

from app.models.quiz import Question, Quiz


def auth_headers(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def get_chapter_quiz_questions(session: Session, chapter_id: int) -> tuple[int, list[Question]]:
    """Helper to get quiz id and questions for a chapter."""
    quiz = session.exec(select(Quiz).where(Quiz.chapter_id == chapter_id)).first()
    questions = list(session.exec(select(Question).where(Question.quiz_id == quiz.id)).all())
    return quiz.id, questions


def test_get_quiz_returns_no_correct_answers(client: TestClient, free_user_token: str):
    r = client.get("/quizzes/1", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    data = r.json()["data"]
    for q in data["questions"]:
        assert "correct_answer" not in q
        assert "accepted_synonyms" not in q
        assert "explanation" not in q


def test_submit_all_correct_returns_100_percent(client: TestClient, free_user_token: str, session: Session):
    _, questions = get_chapter_quiz_questions(session, 1)
    answers = [{"question_id": q.id, "answer": q.correct_answer} for q in questions]
    r = client.post("/quizzes/1/submit", json={"answers": answers}, headers=auth_headers(free_user_token))
    assert r.status_code == 201
    data = r.json()["data"]
    assert data["score"] == 100.0
    assert data["passed"] is True
    assert data["correct_count"] == len(questions)


def test_submit_all_wrong_returns_0_percent(client: TestClient, free_user_token: str, session: Session):
    _, questions = get_chapter_quiz_questions(session, 1)
    answers = [{"question_id": q.id, "answer": "WRONG_ANSWER_XYZ"} for q in questions]
    r = client.post("/quizzes/1/submit", json={"answers": answers}, headers=auth_headers(free_user_token))
    assert r.status_code == 201
    data = r.json()["data"]
    assert data["score"] == 0.0
    assert data["passed"] is False
    assert data["correct_count"] == 0


def test_fill_blank_accepts_synonym(client: TestClient, free_user_token: str, session: Session):
    _, questions = get_chapter_quiz_questions(session, 1)
    # Find the fill_blank question in ch1 (walrus operator)
    fill_blank = next((q for q in questions if q.question_type == "fill_blank"), None)
    assert fill_blank is not None
    # Submit a synonym (not the exact correct_answer)
    import json
    synonyms = json.loads(fill_blank.accepted_synonyms or "[]")
    if synonyms:
        answers = [{"question_id": fill_blank.id, "answer": synonyms[0]}]
        r = client.post("/quizzes/1/submit", json={"answers": answers}, headers=auth_headers(free_user_token))
        assert r.status_code == 201
        # Find result for this question
        for res in r.json()["data"]["results"]:
            if res["question_id"] == fill_blank.id:
                assert res["is_correct"] is True


def test_true_false_case_insensitive(client: TestClient, free_user_token: str, session: Session):
    _, questions = get_chapter_quiz_questions(session, 1)
    tf_q = next((q for q in questions if q.question_type == "true_false"), None)
    assert tf_q is not None
    # Submit with different case
    submitted = tf_q.correct_answer.upper() if tf_q.correct_answer.islower() else tf_q.correct_answer.lower()
    answers = [{"question_id": tf_q.id, "answer": submitted}]
    r = client.post("/quizzes/1/submit", json={"answers": answers}, headers=auth_headers(free_user_token))
    assert r.status_code == 201
    for res in r.json()["data"]["results"]:
        if res["question_id"] == tf_q.id:
            assert res["is_correct"] is True


def test_pass_threshold_70_percent(client: TestClient, free_user_token: str, session: Session):
    _, questions = get_chapter_quiz_questions(session, 1)
    # Answer exactly 3 out of 5 correctly (60%) — should fail with 70% threshold
    answers = []
    for i, q in enumerate(questions):
        if i < 3:
            answers.append({"question_id": q.id, "answer": q.correct_answer})
        else:
            answers.append({"question_id": q.id, "answer": "WRONG"})
    r = client.post("/quizzes/1/submit", json={"answers": answers}, headers=auth_headers(free_user_token))
    assert r.status_code == 201
    data = r.json()["data"]
    assert data["score"] == 60.0
    assert data["passed"] is False


def test_get_past_attempt_by_id(client: TestClient, free_user_token: str, session: Session):
    _, questions = get_chapter_quiz_questions(session, 1)
    answers = [{"question_id": q.id, "answer": q.correct_answer} for q in questions]
    submit_r = client.post("/quizzes/1/submit", json={"answers": answers}, headers=auth_headers(free_user_token))
    attempt_id = submit_r.json()["data"]["attempt_id"]

    r = client.get(f"/quizzes/1/result/{attempt_id}", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    data = r.json()["data"]
    assert data["attempt_id"] == attempt_id
    assert "results" in data


def test_free_user_blocked_from_premium_quiz(client: TestClient, free_user_token: str):
    r = client.get("/quizzes/4", headers=auth_headers(free_user_token))
    assert r.status_code == 403
    assert r.json()["detail"]["error_code"] == "upgrade_required"


def test_missing_answer_counted_as_wrong(client: TestClient, free_user_token: str, session: Session):
    _, questions = get_chapter_quiz_questions(session, 1)
    # Submit empty answers list
    r = client.post("/quizzes/1/submit", json={"answers": []}, headers=auth_headers(free_user_token))
    assert r.status_code == 201
    data = r.json()["data"]
    assert data["correct_count"] == 0
    assert data["score"] == 0.0


def test_quiz_questions_have_required_fields(client: TestClient, free_user_token: str):
    r = client.get("/quizzes/1", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    for q in r.json()["data"]["questions"]:
        assert "id" in q
        assert "question_text" in q
        assert "question_type" in q
