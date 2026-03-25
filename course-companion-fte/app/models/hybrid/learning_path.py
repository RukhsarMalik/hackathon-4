from __future__ import annotations

from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional


class LearningPath(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    generated_at: datetime = Field(default_factory=datetime.utcnow)

    # Input snapshot (what data was fed to LLM)
    quiz_scores_json: str = Field(default="{}")       # JSON: {chapter_id: score}
    completed_chapters_json: str = Field(default="[]")  # JSON: [chapter_id, ...]
    weak_areas_json: str = Field(default="[]")          # JSON: ["topic1", ...]

    # LLM Output
    recommended_path_json: str = Field(default="[]")   # JSON: ordered steps
    reasoning: str = Field(default="")
    estimated_completion_days: int = Field(default=0)
    key_focus_areas_json: str = Field(default="[]")
    encouragement: str = Field(default="")

    # Cost tracking
    tokens_used: int = Field(default=0)
    cost_usd: float = Field(default=0.0)
    model_used: str = Field(default="claude-sonnet-4-20250514")

    is_active: bool = Field(default=True)
