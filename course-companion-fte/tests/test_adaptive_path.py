"""Tests for Phase 2 US1: Adaptive Learning Path (T012-T018, T033)."""
from __future__ import annotations

import json
from datetime import datetime
from unittest.mock import MagicMock, patch

import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session

from app.models.hybrid.cost_log import LLMCostLog
from app.models.hybrid.learning_path import LearningPath


# ---------------------------------------------------------------------------
# Mock helpers
# ---------------------------------------------------------------------------

MOCK_PATH_RESPONSE = {
    "recommended_path": [
        {
            "step": 1,
            "action": "review",
            "chapter_id": 1,
            "chapter_title": "Type Hints Fundamentals",
            "reason": "Score was 55% — needs review",
            "estimated_minutes": 45,
            "priority": "high",
        }
    ],
    "overall_assessment": "Student shows foundational understanding. Needs to strengthen weak areas.",
    "estimated_completion_days": 7,
    "key_focus_areas": ["Type Hints", "Generics"],
    "encouragement": "Keep going! You're making great progress.",
}


def make_mock_openai(response_dict: dict | None = None) -> MagicMock:
    if response_dict is None:
        response_dict = MOCK_PATH_RESPONSE
    mock_message = MagicMock()
    mock_message.choices = [MagicMock()]
    mock_message.choices[0].message.content = json.dumps(response_dict)
    mock_message.usage.prompt_tokens = 500
    mock_message.usage.completion_tokens = 200
    mock_client = MagicMock()
    mock_client.chat.completions.create.return_value = mock_message
    return mock_client


# ---------------------------------------------------------------------------
# T013: test_adaptive_path_blocked_for_free_user
# ---------------------------------------------------------------------------

def test_adaptive_path_blocked_for_free_user(client: TestClient, free_user_token: str):
    r = client.post(
        "/hybrid/learning-path/generate",
        json={"include_reasoning": True},
        headers={"Authorization": f"Bearer {free_user_token}"},
    )
    assert r.status_code == 403
    data = r.json()
    assert data["detail"]["error_code"] == "pro_required"


# ---------------------------------------------------------------------------
# T014: test_adaptive_path_blocked_for_premium_user
# ---------------------------------------------------------------------------

def test_adaptive_path_blocked_for_premium_user(client: TestClient, premium_user_token: str):
    r = client.post(
        "/hybrid/learning-path/generate",
        json={"include_reasoning": True},
        headers={"Authorization": f"Bearer {premium_user_token}"},
    )
    assert r.status_code == 403
    data = r.json()
    assert data["detail"]["error_code"] == "pro_required"


# ---------------------------------------------------------------------------
# T015: test_adaptive_path_works_for_pro_user
# ---------------------------------------------------------------------------

def test_adaptive_path_works_for_pro_user(
    client: TestClient, pro_user_token_and_id: tuple[str, int]
):
    pro_token, _ = pro_user_token_and_id
    mock_client = make_mock_openai()

    with patch("openai.OpenAI", return_value=mock_client):
        r = client.post(
            "/hybrid/learning-path/generate",
            json={"include_reasoning": True},
            headers={"Authorization": f"Bearer {pro_token}"},
        )

    assert r.status_code == 200
    body = r.json()
    assert body["success"] is True
    data = body["data"]
    assert "recommended_path" in data
    assert "reasoning" in data
    assert data["cost_usd"] > 0


# ---------------------------------------------------------------------------
# T016: test_adaptive_path_stores_cost
# ---------------------------------------------------------------------------

def test_adaptive_path_stores_cost(
    client: TestClient, session: Session, pro_user_token_and_id: tuple[str, int]
):
    pro_token, _ = pro_user_token_and_id
    mock_client = make_mock_openai()

    with patch("openai.OpenAI", return_value=mock_client):
        r = client.post(
            "/hybrid/learning-path/generate",
            json={"include_reasoning": True},
            headers={"Authorization": f"Bearer {pro_token}"},
        )
    assert r.status_code == 200

    # Check cost summary endpoint
    r2 = client.get("/admin/costs/summary")
    assert r2.status_code == 200
    summary = r2.json()["data"]
    assert summary["total_requests"] >= 1
    assert summary["total_cost_usd"] > 0


# ---------------------------------------------------------------------------
# T017: test_adaptive_path_monthly_limit
# ---------------------------------------------------------------------------

def test_adaptive_path_monthly_limit(
    client: TestClient, session: Session, pro_user_token_and_id: tuple[str, int]
):
    pro_token, pro_user_id = pro_user_token_and_id

    # Insert a cost log entry that maxes out the monthly budget
    log = LLMCostLog(
        user_id=pro_user_id,
        feature="adaptive_path",
        called_at=datetime.utcnow(),
        input_tokens=1000,
        output_tokens=500,
        total_tokens=1500,
        cost_usd=5.0,
    )
    session.add(log)
    session.commit()

    mock_client = make_mock_openai()

    with patch("openai.OpenAI", return_value=mock_client):
        r = client.post(
            "/hybrid/learning-path/generate",
            json={"include_reasoning": True},
            headers={"Authorization": f"Bearer {pro_token}"},
        )

    assert r.status_code == 429
    assert r.json()["detail"]["error_code"] == "monthly_limit_exceeded"

    # Anthropic should NOT have been called
    mock_client.chat.completions.create.assert_not_called()


# ---------------------------------------------------------------------------
# T018: test_adaptive_path_current_and_history
# ---------------------------------------------------------------------------

def test_adaptive_path_current_and_history(
    client: TestClient, session: Session, pro_user_token_and_id: tuple[str, int]
):
    pro_token, _ = pro_user_token_and_id
    mock_client = make_mock_openai()

    with patch("openai.OpenAI", return_value=mock_client):
        r = client.post(
            "/hybrid/learning-path/generate",
            json={"include_reasoning": True},
            headers={"Authorization": f"Bearer {pro_token}"},
        )
    assert r.status_code == 200
    path_id = r.json()["data"]["id"]

    # GET /current
    r_current = client.get(
        "/hybrid/learning-path/current",
        headers={"Authorization": f"Bearer {pro_token}"},
    )
    assert r_current.status_code == 200
    assert r_current.json()["data"]["id"] == path_id

    # GET /history
    r_history = client.get(
        "/hybrid/learning-path/history",
        headers={"Authorization": f"Bearer {pro_token}"},
    )
    assert r_history.status_code == 200
    assert len(r_history.json()["data"]) >= 1

    # DELETE the path
    r_delete = client.delete(
        f"/hybrid/learning-path/{path_id}",
        headers={"Authorization": f"Bearer {pro_token}"},
    )
    assert r_delete.status_code == 200

    # GET /current should now 404
    r_no_current = client.get(
        "/hybrid/learning-path/current",
        headers={"Authorization": f"Bearer {pro_token}"},
    )
    assert r_no_current.status_code == 404
    assert r_no_current.json()["detail"]["error_code"] == "no_active_path"


# ---------------------------------------------------------------------------
# T033: test_pro_gate_adaptive_path_all_endpoints (parametrized)
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("tier_token_fixture", ["free_user_token", "premium_user_token"])
def test_pro_gate_adaptive_path_all_endpoints(
    request: pytest.FixtureRequest,
    client: TestClient,
    tier_token_fixture: str,
):
    token = request.getfixturevalue(tier_token_fixture)
    headers = {"Authorization": f"Bearer {token}"}

    endpoints = [
        ("POST", "/hybrid/learning-path/generate", {"include_reasoning": True}),
        ("GET", "/hybrid/learning-path/current", None),
        ("GET", "/hybrid/learning-path/history", None),
    ]

    for method, path, body in endpoints:
        if method == "POST":
            r = client.post(path, json=body, headers=headers)
        else:
            r = client.get(path, headers=headers)

        assert r.status_code == 403, f"Expected 403 on {method} {path}, got {r.status_code}"
        detail = r.json()["detail"]
        assert detail["error_code"] == "pro_required"
        assert "current_tier" in detail
