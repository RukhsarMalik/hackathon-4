"""Tests for Phase 2 US2: LLM Assessment (T023-T029, T034)."""
from __future__ import annotations

import json
from unittest.mock import MagicMock, patch

import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, select

from app.models.hybrid.cost_log import LLMCostLog


# ---------------------------------------------------------------------------
# Mock helpers
# ---------------------------------------------------------------------------

MOCK_ASSESSMENT_RESPONSE = {
    "score": 7.5,
    "max_score": 10,
    "passed": True,
    "strengths": ["Correctly explained type hints syntax", "Good use of practical example"],
    "improvements": ["Did not mention Optional type", "Missing explanation of Union types"],
    "missing_concepts": ["Optional", "Union", "TypeVar"],
    "detailed_feedback": (
        "Your answer shows a solid understanding of basic type hints. "
        "You correctly identified that type hints improve code readability and IDE support. "
        "However, to achieve full marks, you should also cover Optional types."
    ),
    "model_answer_hint": (
        "A complete answer should cover: basic syntax (variable: type), "
        "function annotations, Optional for nullable values."
    ),
}


def make_mock_openai(response_dict: dict | None = None) -> MagicMock:
    if response_dict is None:
        response_dict = MOCK_ASSESSMENT_RESPONSE
    mock_message = MagicMock()
    mock_message.choices = [MagicMock()]
    mock_message.choices[0].message.content = json.dumps(response_dict)
    mock_message.usage.prompt_tokens = 400
    mock_message.usage.completion_tokens = 150
    mock_client = MagicMock()
    mock_client.chat.completions.create.return_value = mock_message
    return mock_client


VALID_ANSWER = (
    "Python added type hints in version 3.5 via PEP 484 to improve code readability "
    "and enable better IDE support. Without type hints, it is harder to understand "
    "what types a function expects, leading to bugs. For example, def greet(name) is "
    "ambiguous, while def greet(name: str) -> str: makes the intent clear."
)


# ---------------------------------------------------------------------------
# T024: test_llm_assessment_blocked_for_non_pro
# ---------------------------------------------------------------------------

def test_llm_assessment_blocked_for_non_pro(client: TestClient, free_user_token: str):
    r = client.post(
        "/hybrid/assessments/1/submit",
        json={"answer": VALID_ANSWER},
        headers={"Authorization": f"Bearer {free_user_token}"},
    )
    assert r.status_code == 403
    assert r.json()["detail"]["error_code"] == "pro_required"


# ---------------------------------------------------------------------------
# T025: test_llm_assessment_answer_too_short
# ---------------------------------------------------------------------------

def test_llm_assessment_answer_too_short(
    client: TestClient, pro_user_token_and_id: tuple[str, int]
):
    pro_token, _ = pro_user_token_and_id
    r = client.post(
        "/hybrid/assessments/1/submit",
        json={"answer": "too short"},
        headers={"Authorization": f"Bearer {pro_token}"},
    )
    assert r.status_code == 422


# ---------------------------------------------------------------------------
# T026: test_llm_assessment_answer_too_long
# ---------------------------------------------------------------------------

def test_llm_assessment_answer_too_long(
    client: TestClient, pro_user_token_and_id: tuple[str, int]
):
    pro_token, _ = pro_user_token_and_id
    r = client.post(
        "/hybrid/assessments/1/submit",
        json={"answer": "x" * 2001},
        headers={"Authorization": f"Bearer {pro_token}"},
    )
    assert r.status_code == 422


# ---------------------------------------------------------------------------
# T027: test_llm_assessment_grading_works
# ---------------------------------------------------------------------------

def test_llm_assessment_grading_works(
    client: TestClient, pro_user_token_and_id: tuple[str, int]
):
    pro_token, _ = pro_user_token_and_id
    mock_client = make_mock_openai()

    with patch("openai.OpenAI", return_value=mock_client):
        r = client.post(
            "/hybrid/assessments/1/submit",
            json={"answer": VALID_ANSWER},
            headers={"Authorization": f"Bearer {pro_token}"},
        )

    assert r.status_code == 200
    data = r.json()["data"]
    assert "score" in data
    assert "passed" in data
    assert "strengths" in data
    assert "improvements" in data
    assert "missing_concepts" in data
    assert "detailed_feedback" in data
    assert "model_answer_hint" in data
    assert data["cost_usd"] > 0

    # Rubric and expected_concepts MUST NOT be in response
    assert "rubric" not in data
    assert "expected_concepts" not in data


# ---------------------------------------------------------------------------
# T028: test_llm_assessment_stores_attempt
# ---------------------------------------------------------------------------

def test_llm_assessment_stores_attempt(
    client: TestClient, pro_user_token_and_id: tuple[str, int]
):
    pro_token, _ = pro_user_token_and_id
    mock_client = make_mock_openai()

    with patch("openai.OpenAI", return_value=mock_client):
        r = client.post(
            "/hybrid/assessments/1/submit",
            json={"answer": VALID_ANSWER},
            headers={"Authorization": f"Bearer {pro_token}"},
        )
    assert r.status_code == 200
    attempt_id = r.json()["data"]["id"]

    # GET /attempts/my
    r_my = client.get(
        "/hybrid/assessments/attempts/my",
        headers={"Authorization": f"Bearer {pro_token}"},
    )
    assert r_my.status_code == 200
    assert len(r_my.json()["data"]) >= 1

    # GET /attempts/{id}
    r_detail = client.get(
        f"/hybrid/assessments/attempts/{attempt_id}",
        headers={"Authorization": f"Bearer {pro_token}"},
    )
    assert r_detail.status_code == 200
    assert r_detail.json()["data"]["id"] == attempt_id


# ---------------------------------------------------------------------------
# T029: test_llm_assessment_cost_logged
# ---------------------------------------------------------------------------

def test_llm_assessment_cost_logged(
    client: TestClient, session: Session, pro_user_token_and_id: tuple[str, int]
):
    pro_token, pro_user_id = pro_user_token_and_id
    mock_client = make_mock_openai()

    with patch("openai.OpenAI", return_value=mock_client):
        r = client.post(
            "/hybrid/assessments/1/submit",
            json={"answer": VALID_ANSWER},
            headers={"Authorization": f"Bearer {pro_token}"},
        )
    assert r.status_code == 200

    logs = session.exec(
        select(LLMCostLog).where(
            LLMCostLog.user_id == pro_user_id,
            LLMCostLog.feature == "llm_assessment",
        )
    ).all()
    assert len(logs) >= 1
    assert logs[0].cost_usd > 0


# ---------------------------------------------------------------------------
# T034: test_pro_gate_assessment_all_endpoints (parametrized)
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("tier_token_fixture", ["free_user_token", "premium_user_token"])
def test_pro_gate_assessment_all_endpoints(
    request: pytest.FixtureRequest,
    client: TestClient,
    tier_token_fixture: str,
):
    token = request.getfixturevalue(tier_token_fixture)
    headers = {"Authorization": f"Bearer {token}"}

    endpoints = [
        ("GET", "/hybrid/assessments/1/questions", None),
        ("POST", "/hybrid/assessments/1/submit", {"answer": VALID_ANSWER}),
        ("GET", "/hybrid/assessments/attempts/my", None),
    ]

    for method, path, body in endpoints:
        if method == "POST":
            r = client.post(path, json=body, headers=headers)
        else:
            r = client.get(path, headers=headers)

        assert r.status_code == 403, f"Expected 403 on {method} {path}, got {r.status_code}"
        assert r.json()["detail"]["error_code"] == "pro_required"
