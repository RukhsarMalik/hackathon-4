from __future__ import annotations

from sqlmodel import SQLModel, Field
from datetime import datetime
from datetime import date as date_type
from typing import Optional


class UserProgress(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    chapter_id: int = Field(foreign_key="chapter.id")
    is_completed: bool = Field(default=False)
    completed_at: Optional[datetime] = None
    time_spent_minutes: int = Field(default=0)


class StudySession(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    date: date_type = Field(default_factory=date_type.today)
    duration_minutes: int
    chapter_id: Optional[int] = None


class ProgressStats(SQLModel):
    user_id: int
    completion_percentage: float
    chapters_completed: int
    total_accessible_chapters: int
    current_streak: int
    total_study_time_minutes: int


class StudySessionCreate(SQLModel):
    duration_minutes: int
    chapter_id: Optional[int] = None
