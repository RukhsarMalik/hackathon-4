"""Tests for Phase 2 US4+US5: Cost Tracking Endpoints (T035-T038)."""
from __future__ import annotations

from datetime import datetime

from fastapi.testclient import TestClient
from sqlmodel import Session

from app.models.hybrid.cost_log import LLMCostLog


def _insert_log(session: Session, user_id: int, feature: str, cost: float) -> LLMCostLog:
    log = LLMCostLog(
        user_id=user_id,
        feature=feature,
        called_at=datetime.utcnow(),
        input_tokens=300,
        output_tokens=100,
        total_tokens=400,
        cost_usd=cost,
        model="claude-sonnet-4-20250514",
    )
    session.add(log)
    session.commit()
    session.refresh(log)
    return log


# ---------------------------------------------------------------------------
# T035: test_cost_log_created
# ---------------------------------------------------------------------------

def test_cost_log_created(client: TestClient, session: Session, pro_user_token_and_id: tuple[str, int]):
    _, pro_user_id = pro_user_token_and_id
    _insert_log(session, pro_user_id, "adaptive_path", 0.018)

    r = client.get("/admin/costs/summary")
    assert r.status_code == 200
    data = r.json()["data"]
    assert data["total_requests"] >= 1
    assert data["total_cost_usd"] > 0


# ---------------------------------------------------------------------------
# T036: test_user_usage_endpoint
# ---------------------------------------------------------------------------

def test_user_usage_endpoint(
    client: TestClient, session: Session, pro_user_token_and_id: tuple[str, int]
):
    pro_token, pro_user_id = pro_user_token_and_id
    _insert_log(session, pro_user_id, "adaptive_path", 0.018)
    _insert_log(session, pro_user_id, "llm_assessment", 0.014)

    r = client.get(
        "/hybrid/my-usage",
        headers={"Authorization": f"Bearer {pro_token}"},
    )
    assert r.status_code == 200
    data = r.json()["data"]
    assert data["requests_today"] >= 2
    assert data["cost_this_month"] > 0
    assert data["remaining_usd"] < 5.0


# ---------------------------------------------------------------------------
# T037: test_admin_cost_summary
# ---------------------------------------------------------------------------

def test_admin_cost_summary(
    client: TestClient,
    session: Session,
    pro_user_token_and_id: tuple[str, int],
    premium_user_token_and_id: tuple[str, int],
):
    _, pro_user_id = pro_user_token_and_id
    _, premium_user_id = premium_user_token_and_id

    _insert_log(session, pro_user_id, "adaptive_path", 0.018)
    _insert_log(session, pro_user_id, "llm_assessment", 0.014)
    _insert_log(session, premium_user_id, "adaptive_path", 0.018)

    # No auth required
    r = client.get("/admin/costs/summary")
    assert r.status_code == 200
    data = r.json()["data"]

    feature_names = {f["feature"] for f in data["by_feature"]}
    assert "adaptive_path" in feature_names
    assert "llm_assessment" in feature_names

    user_ids = {u["user_id"] for u in data["by_user"]}
    assert pro_user_id in user_ids
    assert premium_user_id in user_ids


# ---------------------------------------------------------------------------
# T038: test_admin_cost_user_breakdown
# ---------------------------------------------------------------------------

def test_admin_cost_user_breakdown(
    client: TestClient,
    session: Session,
    pro_user_token_and_id: tuple[str, int],
):
    _, pro_user_id = pro_user_token_and_id
    _insert_log(session, pro_user_id, "adaptive_path", 0.018)
    _insert_log(session, pro_user_id, "llm_assessment", 0.014)

    r = client.get(f"/admin/costs/user/{pro_user_id}")
    assert r.status_code == 200
    data = r.json()["data"]

    assert data["user_id"] == pro_user_id
    assert data["total_requests"] >= 2
    feature_names = {f["feature"] for f in data["by_feature"]}
    assert "adaptive_path" in feature_names
    assert "llm_assessment" in feature_names
