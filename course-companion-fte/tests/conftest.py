from __future__ import annotations

import json
import os
import pytest
from fastapi.testclient import TestClient
from sqlmodel import SQLModel, Session, create_engine
from sqlmodel.pool import StaticPool

from app.main import app
from app.database import get_session
from app.models.chapter import Chapter
from app.models.quiz import Quiz, Question
from app.models.user import User
from app.models.hybrid.llm_assessment import OpenQuestion


def seed_open_questions_for_test(session: Session):
    """Seed open questions used by Phase 2 tests."""
    import json as _json
    questions = [
        OpenQuestion(
            chapter_id=1,
            question_text="Explain why Python added type hints.",
            expected_concepts=_json.dumps(["readability", "IDE support"]),
            rubric=_json.dumps({"syntax": {"points": 5, "description": "Explains syntax"}}),
            max_points=10,
            difficulty="beginner",
        ),
        OpenQuestion(
            chapter_id=2,
            question_text="Compare Optional[str] and str | None.",
            expected_concepts=_json.dumps(["Optional", "Union"]),
            rubric=_json.dumps({"comparison": {"points": 5, "description": "Compares correctly"}}),
            max_points=10,
            difficulty="intermediate",
        ),
    ]
    for q in questions:
        session.add(q)
    session.commit()


def seed_test_db(session: Session):
    seed_dir = os.path.join(os.path.dirname(__file__), "..", "seed_data")

    with open(os.path.join(seed_dir, "chapters.json")) as f:
        chapters_data = json.load(f)

    chapter_map = {}
    for ch_data in chapters_data:
        chapter = Chapter(**ch_data)
        session.add(chapter)
        session.flush()
        chapter_map[ch_data["order_num"]] = chapter.id

    with open(os.path.join(seed_dir, "quizzes.json")) as f:
        quizzes_data = json.load(f)

    for quiz_data in quizzes_data:
        order_num = quiz_data.pop("chapter_order_num")
        questions_data = quiz_data.pop("questions")
        chapter_id = chapter_map[order_num]
        quiz = Quiz(chapter_id=chapter_id, **quiz_data)
        session.add(quiz)
        session.flush()
        for q_data in questions_data:
            if q_data.get("options") and isinstance(q_data["options"], list):
                q_data["options"] = json.dumps(q_data["options"])
            if q_data.get("accepted_synonyms") and isinstance(q_data["accepted_synonyms"], list):
                q_data["accepted_synonyms"] = json.dumps(q_data["accepted_synonyms"])
            question = Question(quiz_id=quiz.id, **q_data)
            session.add(question)

    session.commit()


@pytest.fixture(name="session")
def session_fixture():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool
    )
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        seed_test_db(session)
        seed_open_questions_for_test(session)
        yield session


@pytest.fixture(name="client")
def client_fixture(session: Session):
    def get_session_override():
        yield session

    app.dependency_overrides[get_session] = get_session_override
    client = TestClient(app)
    yield client
    app.dependency_overrides.clear()


@pytest.fixture(name="free_user_token")
def free_user_token_fixture(client: TestClient):
    r = client.post("/auth/register", json={
        "email": "free@test.com", "password": "test1234", "full_name": "Free User"
    })
    assert r.status_code == 201
    return r.json()["data"]["token"]


@pytest.fixture(name="free_user_id")
def free_user_id_fixture(client: TestClient):
    r = client.post("/auth/register", json={
        "email": "freeid@test.com", "password": "test1234", "full_name": "Free User ID"
    })
    assert r.status_code == 201
    return r.json()["data"]["id"]


@pytest.fixture(name="free_user_token_and_id")
def free_user_token_and_id_fixture(client: TestClient):
    r = client.post("/auth/register", json={
        "email": "freeboth@test.com", "password": "test1234", "full_name": "Free Both"
    })
    assert r.status_code == 201
    return r.json()["data"]["token"], r.json()["data"]["id"]


@pytest.fixture(name="premium_user_token")
def premium_user_token_fixture(client: TestClient, session: Session):
    r = client.post("/auth/register", json={
        "email": "premium@test.com", "password": "test1234", "full_name": "Premium User"
    })
    assert r.status_code == 201
    user_id = r.json()["data"]["id"]
    token = r.json()["data"]["token"]
    user = session.get(User, user_id)
    user.tier = "premium"
    session.add(user)
    session.commit()
    return token


@pytest.fixture(name="premium_user_token_and_id")
def premium_user_token_and_id_fixture(client: TestClient, session: Session):
    r = client.post("/auth/register", json={
        "email": "premiumboth@test.com", "password": "test1234", "full_name": "Premium Both"
    })
    assert r.status_code == 201
    user_id = r.json()["data"]["id"]
    token = r.json()["data"]["token"]
    user = session.get(User, user_id)
    user.tier = "premium"
    session.add(user)
    session.commit()
    return token, user_id


@pytest.fixture(name="pro_user_token_and_id")
def pro_user_token_and_id_fixture(client: TestClient, session: Session):
    r = client.post("/auth/register", json={
        "email": "pro@test.com", "password": "test1234", "full_name": "Pro User"
    })
    assert r.status_code == 201
    user_id = r.json()["data"]["id"]
    token = r.json()["data"]["token"]
    user = session.get(User, user_id)
    user.tier = "pro"
    session.add(user)
    session.commit()
    return token, user_id


@pytest.fixture(name="pro_user_token")
def pro_user_token_fixture(client: TestClient, session: Session):
    r = client.post("/auth/register", json={
        "email": "proonly@test.com", "password": "test1234", "full_name": "Pro Only"
    })
    assert r.status_code == 201
    user_id = r.json()["data"]["id"]
    token = r.json()["data"]["token"]
    user = session.get(User, user_id)
    user.tier = "pro"
    session.add(user)
    session.commit()
    return token
