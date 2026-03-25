from __future__ import annotations

from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional


class OpenQuestion(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    chapter_id: int = Field(foreign_key="chapter.id", index=True)
    question_text: str
    expected_concepts: str  # JSON list of key concepts
    rubric: str             # JSON: {criterion: {points, description}}
    max_points: int = Field(default=10)
    difficulty: str         # beginner, intermediate, advanced


class LLMAssessmentAttempt(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    question_id: int = Field(foreign_key="openquestion.id")
    submitted_at: datetime = Field(default_factory=datetime.utcnow)

    # Student input
    student_answer: str

    # LLM output
    score: float             # 0-10
    max_score: float = Field(default=10.0)
    percentage: float        # score / max_score * 100
    passed: bool             # percentage >= 70

    # Detailed feedback
    strengths: str           # JSON list
    improvements: str        # JSON list
    missing_concepts: str    # JSON list
    detailed_feedback: str
    model_answer_hint: str

    # Cost tracking
    tokens_used: int = Field(default=0)
    cost_usd: float = Field(default=0.0)
    model_used: str = Field(default="claude-sonnet-4-20250514")
