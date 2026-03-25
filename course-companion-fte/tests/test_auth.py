from __future__ import annotations

import pytest
from fastapi.testclient import TestClient


def test_register_creates_user(client: TestClient):
    r = client.post("/auth/register", json={
        "email": "newuser@test.com", "password": "secure123", "full_name": "New User"
    })
    assert r.status_code == 201
    data = r.json()
    assert data["success"] is True
    assert data["data"]["email"] == "newuser@test.com"
    assert data["data"]["tier"] == "free"
    assert "token" in data["data"]


def test_register_duplicate_email_returns_409(client: TestClient):
    client.post("/auth/register", json={
        "email": "dup@test.com", "password": "secure123", "full_name": "Dup User"
    })
    r = client.post("/auth/register", json={
        "email": "dup@test.com", "password": "other123", "full_name": "Dup2"
    })
    assert r.status_code == 409
    assert r.json()["detail"]["error_code"] == "email_already_registered"


def test_login_valid_credentials(client: TestClient):
    client.post("/auth/register", json={
        "email": "login@test.com", "password": "mypass123", "full_name": "Login User"
    })
    r = client.post("/auth/login", json={
        "email": "login@test.com", "password": "mypass123"
    })
    assert r.status_code == 200
    data = r.json()
    assert data["success"] is True
    assert "token" in data["data"]
    assert data["data"]["user"]["email"] == "login@test.com"


def test_login_wrong_password_returns_401(client: TestClient):
    client.post("/auth/register", json={
        "email": "wrongpw@test.com", "password": "correct123", "full_name": "Wrong PW"
    })
    r = client.post("/auth/login", json={
        "email": "wrongpw@test.com", "password": "wrongpass"
    })
    assert r.status_code == 401
    assert r.json()["detail"]["error_code"] == "invalid_credentials"


def test_login_nonexistent_user_returns_401(client: TestClient):
    r = client.post("/auth/login", json={
        "email": "ghost@test.com", "password": "whatever"
    })
    assert r.status_code == 401


def test_protected_endpoint_requires_token(client: TestClient):
    r = client.get("/chapters/")
    assert r.status_code in (401, 403)  # HTTPBearer returns 403 when missing (starlette version dependent)


def test_protected_endpoint_with_invalid_token(client: TestClient):
    r = client.get("/chapters/", headers={"Authorization": "Bearer invalidtoken123"})
    assert r.status_code == 401
