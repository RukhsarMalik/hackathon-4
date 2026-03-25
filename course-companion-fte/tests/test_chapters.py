from __future__ import annotations

import pytest
from fastapi.testclient import TestClient


def auth_headers(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def test_list_chapters_returns_all_six(client: TestClient, free_user_token: str):
    r = client.get("/chapters/", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    data = r.json()
    assert data["success"] is True
    chapters = data["data"]["chapters"]
    assert len(chapters) == 6


def test_get_free_chapter_as_free_user_returns_200(client: TestClient, free_user_token: str):
    # Chapter 1 is free
    r = client.get("/chapters/1", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    data = r.json()
    assert data["success"] is True
    assert data["data"]["order_num"] == 1
    assert "content_markdown" in data["data"]


def test_get_premium_chapter_as_free_user_returns_403(client: TestClient, free_user_token: str):
    # Chapter 4 is premium (order_num=4 > 3)
    r = client.get("/chapters/4", headers=auth_headers(free_user_token))
    assert r.status_code == 403
    assert r.json()["detail"]["error_code"] == "upgrade_required"


def test_get_premium_chapter_as_premium_user_returns_200(client: TestClient, premium_user_token: str):
    r = client.get("/chapters/4", headers=auth_headers(premium_user_token))
    assert r.status_code == 200
    data = r.json()
    assert data["success"] is True
    assert data["data"]["order_num"] == 4


def test_chapter_summary_returns_no_content_markdown(client: TestClient, free_user_token: str):
    r = client.get("/chapters/1/summary", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    data = r.json()
    assert "content_markdown" not in data["data"]
    assert "title" in data["data"]
    assert "description" in data["data"]


def test_chapter_not_found_returns_404(client: TestClient, free_user_token: str):
    r = client.get("/chapters/999", headers=auth_headers(free_user_token))
    assert r.status_code == 404
    assert r.json()["detail"]["error_code"] == "chapter_not_found"


def test_list_chapters_ordered_by_order_num(client: TestClient, free_user_token: str):
    r = client.get("/chapters/", headers=auth_headers(free_user_token))
    chapters = r.json()["data"]["chapters"]
    order_nums = [c["order_num"] for c in chapters]
    assert order_nums == sorted(order_nums)


def test_chapter_3_accessible_for_free_user(client: TestClient, free_user_token: str):
    # Chapter 3 is the last free chapter
    r = client.get("/chapters/3", headers=auth_headers(free_user_token))
    assert r.status_code == 200


def test_chapter_6_blocked_for_free_user(client: TestClient, free_user_token: str):
    r = client.get("/chapters/6", headers=auth_headers(free_user_token))
    assert r.status_code == 403
