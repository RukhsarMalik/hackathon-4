from __future__ import annotations

from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional


class Quiz(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    chapter_id: int = Field(foreign_key="chapter.id")
    title: str
    pass_threshold: float = Field(default=70.0)


class Question(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    quiz_id: int = Field(foreign_key="quiz.id")
    question_text: str
    question_type: str  # multiple_choice, true_false, fill_blank
    options: Optional[str] = None  # JSON string
    correct_answer: str
    accepted_synonyms: Optional[str] = None  # JSON string
    explanation: str
    points: int = Field(default=1)


class QuizAttempt(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    quiz_id: int = Field(foreign_key="quiz.id")
    user_id: int = Field(foreign_key="user.id")
    score: float
    passed: bool
    correct_count: int
    total_questions: int
    results_json: str  # JSON string
    submitted_at: datetime = Field(default_factory=datetime.utcnow)


class QuestionPublic(SQLModel):
    id: int
    question_text: str
    question_type: str
    options: Optional[list[str]] = None


class QuizPublic(SQLModel):
    id: int
    chapter_id: int
    title: str
    pass_threshold: float
    questions: list[QuestionPublic]


class QuestionResult(SQLModel):
    question_id: int
    is_correct: bool
    correct_answer: str
    explanation: str


class QuizResult(SQLModel):
    attempt_id: int
    score: float
    passed: bool
    correct_count: int
    total_questions: int
    results: list[QuestionResult]
