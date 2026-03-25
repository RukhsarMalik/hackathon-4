from __future__ import annotations

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import json
import os
from sqlmodel import Session, select

from app.database import create_db_and_tables, engine
from app.config import get_settings
from app.models.user import User
from app.models.chapter import Chapter
from app.models.quiz import Quiz, Question, QuizAttempt
from app.models.progress import UserProgress, StudySession

# Phase 2: Import hybrid models BEFORE create_db_and_tables() so SQLModel registers them
from app.models.hybrid.cost_log import LLMCostLog
from app.models.hybrid.learning_path import LearningPath
from app.models.hybrid.llm_assessment import OpenQuestion, LLMAssessmentAttempt


def seed_database():
    with Session(engine) as session:
        # Check if already seeded
        chapters = session.exec(select(Chapter)).all()
        if chapters:
            return

        # Load chapter seed data
        seed_dir = os.path.join(os.path.dirname(__file__), "..", "seed_data")
        chapters_file = os.path.join(seed_dir, "chapters.json")
        quizzes_file = os.path.join(seed_dir, "quizzes.json")

        with open(chapters_file) as f:
            chapters_data = json.load(f)

        chapter_map = {}
        for ch_data in chapters_data:
            chapter = Chapter(**ch_data)
            session.add(chapter)
            session.flush()
            chapter_map[ch_data["order_num"]] = chapter.id

        with open(quizzes_file) as f:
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


def seed_open_questions(session: Session) -> None:
    """Seed open questions for Phase 2 LLM assessments (idempotent)."""
    existing = session.exec(select(OpenQuestion)).first()
    if existing:
        return

    seed_dir = os.path.join(os.path.dirname(__file__), "..", "seed_data")
    questions_file = os.path.join(seed_dir, "open_questions.json")

    if not os.path.exists(questions_file):
        return

    with open(questions_file) as f:
        questions_data = json.load(f)

    # Build chapter_id mapping from order_num if needed (questions use direct chapter_id)
    for q_data in questions_data:
        question = OpenQuestion(
            chapter_id=q_data["chapter_id"],
            question_text=q_data["question_text"],
            expected_concepts=json.dumps(q_data["expected_concepts"]),
            rubric=json.dumps(q_data["rubric"]),
            max_points=q_data.get("max_points", 10),
            difficulty=q_data.get("difficulty", "intermediate"),
        )
        session.add(question)

    session.commit()


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    seed_database()
    with Session(engine) as session:
        seed_open_questions(session)
    yield


app = FastAPI(
    title="Course Companion FTE API",
    description="Deterministic backend for Modern Python with Typing course",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://chat.openai.com",
        "https://chatgpt.com",
        "http://localhost:3000",
        "http://localhost:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["system"])
def health():
    settings = get_settings()
    return {
        "status": "ok",
        "version": "1.0.0",
        "hybrid_features": settings.hybrid_features_enabled,
    }


# Serve chat frontend
static_dir = os.path.join(os.path.dirname(__file__), "static")
app.mount("/static", StaticFiles(directory=static_dir), name="static")

@app.get("/", include_in_schema=False)
def serve_frontend():
    return FileResponse(os.path.join(static_dir, "index.html"))

# Import and register Phase 1 routers
from app.routers import auth, chapters, navigation, search, quizzes, progress, access, chat  # noqa: E402

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(chapters.router, prefix="/chapters", tags=["chapters"])
app.include_router(navigation.router, prefix="/chapters", tags=["navigation"])
app.include_router(search.router, prefix="/search", tags=["search"])
app.include_router(quizzes.router, prefix="/quizzes", tags=["quizzes"])
app.include_router(progress.router, prefix="/progress", tags=["progress"])
app.include_router(access.router, prefix="/access", tags=["access"])
app.include_router(chat.router, tags=["chat"])

# Import and register Phase 2 hybrid routers
from app.routers.hybrid import adaptive_path, llm_assessment, cost_admin  # noqa: E402

app.include_router(
    adaptive_path.router,
    prefix="/hybrid/learning-path",
    tags=["Hybrid - Adaptive Path (Pro Only)"],
)
app.include_router(
    llm_assessment.router,
    prefix="/hybrid/assessments",
    tags=["Hybrid - LLM Assessments (Pro Only)"],
)
app.include_router(
    cost_admin.usage_router,
    prefix="",
    tags=["Hybrid - Usage"],
)
app.include_router(
    cost_admin.admin_router,
    prefix="/admin/costs",
    tags=["Admin - Cost Tracking"],
)
