from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session

from app.models.user import User


def auth_headers(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def test_free_user_denied_premium_chapter(client: TestClient, free_user_token_and_id: tuple):
    token, user_id = free_user_token_and_id
    r = client.get(f"/access/check/{user_id}/chapter/4", headers=auth_headers(token))
    assert r.status_code == 200
    data = r.json()["data"]
    assert data["allowed"] is False
    assert data["reason"] == "upgrade_required"
    assert data["upgrade_message"] is not None


def test_free_user_allowed_free_chapter(client: TestClient, free_user_token_and_id: tuple):
    token, user_id = free_user_token_and_id
    r = client.get(f"/access/check/{user_id}/chapter/1", headers=auth_headers(token))
    assert r.status_code == 200
    assert r.json()["data"]["allowed"] is True


def test_premium_user_allowed_all_chapters(client: TestClient, premium_user_token_and_id: tuple):
    token, user_id = premium_user_token_and_id
    for chapter_id in [1, 2, 3, 4, 5, 6]:
        r = client.get(f"/access/check/{user_id}/chapter/{chapter_id}", headers=auth_headers(token))
        assert r.status_code == 200
        assert r.json()["data"]["allowed"] is True, f"Chapter {chapter_id} should be allowed for premium"


def test_pro_user_has_hybrid_enabled(client: TestClient, pro_user_token_and_id: tuple):
    token, user_id = pro_user_token_and_id
    r = client.get(f"/access/tier/{user_id}", headers=auth_headers(token))
    assert r.status_code == 200
    data = r.json()["data"]
    assert data["tier"] == "pro"
    assert data["hybrid_enabled"] is True


def test_access_tier_returns_correct_limits_for_free(client: TestClient, free_user_token_and_id: tuple):
    token, user_id = free_user_token_and_id
    r = client.get(f"/access/tier/{user_id}", headers=auth_headers(token))
    assert r.status_code == 200
    data = r.json()["data"]
    assert data["tier"] == "free"
    assert data["max_chapter_order"] == 3
    assert data["hybrid_enabled"] is False
    assert data["accessible_chapters"] == 3
    assert data["total_chapters"] == 6


def test_invalid_resource_type_returns_400(client: TestClient, free_user_token_and_id: tuple):
    token, user_id = free_user_token_and_id
    r = client.get(f"/access/check/{user_id}/lesson/1", headers=auth_headers(token))
    assert r.status_code == 400
    assert r.json()["detail"]["error_code"] == "invalid_resource_type"


def test_own_tier_only_403_for_another_user(client: TestClient, free_user_token_and_id: tuple, premium_user_token_and_id: tuple):
    free_token, free_id = free_user_token_and_id
    _, premium_id = premium_user_token_and_id
    # Free user tries to check premium user's tier
    r = client.get(f"/access/tier/{premium_id}", headers=auth_headers(free_token))
    assert r.status_code == 403
    assert r.json()["detail"]["error_code"] == "forbidden"


def test_nonexistent_resource_returns_404(client: TestClient, free_user_token_and_id: tuple):
    token, user_id = free_user_token_and_id
    r = client.get(f"/access/check/{user_id}/chapter/999", headers=auth_headers(token))
    assert r.status_code == 404


def test_upgrade_options_present_for_free_user(client: TestClient, free_user_token_and_id: tuple):
    token, user_id = free_user_token_and_id
    r = client.get(f"/access/tier/{user_id}", headers=auth_headers(token))
    assert r.status_code == 200
    data = r.json()["data"]
    assert len(data["upgrade_options"]) == 2
    tiers = [opt["tier"] for opt in data["upgrade_options"]]
    assert "premium" in tiers
    assert "pro" in tiers
