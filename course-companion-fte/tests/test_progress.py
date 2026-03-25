from __future__ import annotations

import pytest
from datetime import date, timedelta
from fastapi.testclient import TestClient
from sqlmodel import Session

from app.models.progress import StudySession
from app.services.progress_service import calculate_streak


def auth_headers(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def test_mark_chapter_complete(client: TestClient, free_user_token_and_id: tuple):
    token, user_id = free_user_token_and_id
    r = client.put(
        f"/progress/{user_id}/chapters/1",
        json={"is_completed": True},
        headers=auth_headers(token)
    )
    assert r.status_code == 200
    data = r.json()
    assert data["success"] is True
    assert data["data"]["is_completed"] is True
    assert data["data"]["completed_at"] is not None


def test_mark_chapter_incomplete(client: TestClient, free_user_token_and_id: tuple):
    token, user_id = free_user_token_and_id
    # First mark complete
    client.put(
        f"/progress/{user_id}/chapters/1",
        json={"is_completed": True},
        headers=auth_headers(token)
    )
    # Then mark incomplete
    r = client.put(
        f"/progress/{user_id}/chapters/1",
        json={"is_completed": False},
        headers=auth_headers(token)
    )
    assert r.status_code == 200
    assert r.json()["data"]["is_completed"] is False
    assert r.json()["data"]["completed_at"] is None


def test_completion_percentage_free_user_uses_3_not_6(client: TestClient, free_user_token_and_id: tuple):
    token, user_id = free_user_token_and_id
    # Mark 1 of 3 accessible chapters complete
    client.put(
        f"/progress/{user_id}/chapters/1",
        json={"is_completed": True},
        headers=auth_headers(token)
    )
    r = client.get(f"/progress/{user_id}/stats", headers=auth_headers(token))
    assert r.status_code == 200
    data = r.json()["data"]
    assert data["total_accessible_chapters"] == 3
    assert data["completion_percentage"] == pytest.approx(33.3, abs=0.1)


def test_streak_zero_days():
    """No sessions → streak is 0."""
    assert calculate_streak([]) == 0


def test_streak_one_day():
    """Session today → streak is 1."""
    sessions = [StudySession(user_id=1, duration_minutes=30, date=date.today())]
    assert calculate_streak(sessions) == 1


def test_streak_three_consecutive_days():
    """Sessions on 3 consecutive days ending today → streak is 3."""
    today = date.today()
    sessions = [
        StudySession(user_id=1, duration_minutes=30, date=today),
        StudySession(user_id=1, duration_minutes=30, date=today - timedelta(days=1)),
        StudySession(user_id=1, duration_minutes=30, date=today - timedelta(days=2)),
    ]
    assert calculate_streak(sessions) == 3


def test_streak_broken_streak_resets():
    """Gap of 2 days breaks the streak."""
    today = date.today()
    sessions = [
        StudySession(user_id=1, duration_minutes=30, date=today),
        # Skip yesterday
        StudySession(user_id=1, duration_minutes=30, date=today - timedelta(days=2)),
    ]
    assert calculate_streak(sessions) == 1


def test_streak_yesterday_counts():
    """Session only yesterday (not today) still counts as streak 1."""
    yesterday = date.today() - timedelta(days=1)
    sessions = [StudySession(user_id=1, duration_minutes=30, date=yesterday)]
    assert calculate_streak(sessions) == 1


def test_streak_older_than_yesterday_is_zero():
    """Session 2 days ago → streak is 0."""
    two_days_ago = date.today() - timedelta(days=2)
    sessions = [StudySession(user_id=1, duration_minutes=30, date=two_days_ago)]
    assert calculate_streak(sessions) == 0


def test_session_logged_correctly(client: TestClient, free_user_token_and_id: tuple):
    token, user_id = free_user_token_and_id
    r = client.post(
        f"/progress/{user_id}/session",
        json={"duration_minutes": 45, "chapter_id": 1},
        headers=auth_headers(token)
    )
    assert r.status_code == 201
    data = r.json()
    assert data["success"] is True
    assert data["data"]["duration_minutes"] == 45
    assert data["data"]["chapter_id"] == 1


def test_invalid_duration_returns_400(client: TestClient, free_user_token_and_id: tuple):
    token, user_id = free_user_token_and_id
    r = client.post(
        f"/progress/{user_id}/session",
        json={"duration_minutes": 0},
        headers=auth_headers(token)
    )
    assert r.status_code == 400
    assert r.json()["detail"]["error_code"] == "invalid_duration"


def test_cannot_access_other_user_progress(client: TestClient, free_user_token_and_id: tuple, premium_user_token_and_id: tuple):
    free_token, free_id = free_user_token_and_id
    _, premium_id = premium_user_token_and_id
    # Free user tries to access premium user's progress
    r = client.get(f"/progress/{premium_id}", headers=auth_headers(free_token))
    assert r.status_code == 403
    assert r.json()["detail"]["error_code"] == "forbidden"


def test_get_progress_returns_chapters(client: TestClient, free_user_token_and_id: tuple):
    token, user_id = free_user_token_and_id
    # Mark a chapter complete first
    client.put(
        f"/progress/{user_id}/chapters/1",
        json={"is_completed": True},
        headers=auth_headers(token)
    )
    r = client.get(f"/progress/{user_id}", headers=auth_headers(token))
    assert r.status_code == 200
    data = r.json()["data"]
    assert data["user_id"] == user_id
    assert len(data["chapters"]) >= 1
