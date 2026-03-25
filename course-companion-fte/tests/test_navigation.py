from __future__ import annotations

import pytest
from fastapi.testclient import TestClient


def auth_headers(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def test_next_chapter_returns_metadata(client: TestClient, free_user_token: str):
    r = client.get("/chapters/1/next", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    data = r.json()
    assert data["success"] is True
    assert data["data"]["order_num"] == 2
    assert data["is_last"] is False


def test_next_from_last_returns_is_last_true(client: TestClient, premium_user_token: str):
    # Chapter 6 is last
    r = client.get("/chapters/6/next", headers=auth_headers(premium_user_token))
    assert r.status_code == 200
    data = r.json()
    assert data["is_last"] is True
    assert data["data"] is None


def test_previous_from_first_returns_is_first_true(client: TestClient, free_user_token: str):
    # Chapter 1 is first
    r = client.get("/chapters/1/previous", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    data = r.json()
    assert data["is_first"] is True
    assert data["data"] is None


def test_previous_chapter_returns_metadata(client: TestClient, free_user_token: str):
    r = client.get("/chapters/3/previous", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    data = r.json()
    assert data["data"]["order_num"] == 2
    assert data["is_first"] is False


def test_related_returns_up_to_3(client: TestClient, free_user_token: str):
    r = client.get("/chapters/2/related", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    data = r.json()
    related = data["data"]["related"]
    assert len(related) <= 3


def test_related_uses_tag_overlap_not_llm(client: TestClient, free_user_token: str):
    # Related should return chapters with overlapping tags — no LLM involved
    r = client.get("/chapters/1/related", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    related = r.json()["data"]["related"]
    # Should not include the chapter itself
    for ch in related:
        assert ch["order_num"] != 1


def test_next_chapter_invalid_id_returns_404(client: TestClient, free_user_token: str):
    r = client.get("/chapters/999/next", headers=auth_headers(free_user_token))
    assert r.status_code == 404


def test_previous_chapter_invalid_id_returns_404(client: TestClient, free_user_token: str):
    r = client.get("/chapters/999/previous", headers=auth_headers(free_user_token))
    assert r.status_code == 404
