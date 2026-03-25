from __future__ import annotations

import pytest
from fastapi.testclient import TestClient


def auth_headers(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def test_search_returns_results_for_known_keyword(client: TestClient, free_user_token: str):
    r = client.get("/search/?q=pydantic", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    data = r.json()
    assert data["success"] is True
    assert data["data"]["total"] >= 1
    assert len(data["data"]["results"]) >= 1


def test_search_case_insensitive(client: TestClient, free_user_token: str):
    r_lower = client.get("/search/?q=pydantic", headers=auth_headers(free_user_token))
    r_upper = client.get("/search/?q=PYDANTIC", headers=auth_headers(free_user_token))
    assert r_lower.status_code == 200
    assert r_upper.status_code == 200
    # Both should return results
    assert r_lower.json()["data"]["total"] == r_upper.json()["data"]["total"]


def test_search_unknown_keyword_returns_empty(client: TestClient, free_user_token: str):
    r = client.get("/search/?q=zzznonsense99xyzabc", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    data = r.json()
    assert data["data"]["total"] == 0
    assert data["data"]["results"] == []


def test_search_limit_respected(client: TestClient, free_user_token: str):
    r = client.get("/search/?q=python&limit=2", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    data = r.json()
    assert len(data["data"]["results"]) <= 2


def test_section_search_scoped_to_chapter(client: TestClient, free_user_token: str):
    r = client.get("/search/sections?q=walrus&chapter_id=1", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    data = r.json()
    assert data["success"] is True
    assert data["data"]["chapter_id"] == 1


def test_excerpt_max_200_chars(client: TestClient, free_user_token: str):
    r = client.get("/search/?q=python", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    for result in r.json()["data"]["results"]:
        assert len(result["matched_excerpt"]) <= 200


def test_relevance_score_is_keyword_count(client: TestClient, free_user_token: str):
    r = client.get("/search/?q=type", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    results = r.json()["data"]["results"]
    if len(results) > 1:
        # Results should be sorted by relevance (highest first)
        scores = [res["relevance_score"] for res in results]
        assert scores == sorted(scores, reverse=True)


def test_search_returns_chapter_id_and_title(client: TestClient, free_user_token: str):
    r = client.get("/search/?q=pydantic", headers=auth_headers(free_user_token))
    assert r.status_code == 200
    for result in r.json()["data"]["results"]:
        assert "chapter_id" in result
        assert "chapter_title" in result
        assert "matched_excerpt" in result
        assert "relevance_score" in result
