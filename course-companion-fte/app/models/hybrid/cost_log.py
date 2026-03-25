from __future__ import annotations

from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional


class LLMCostLog(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    feature: str  # "adaptive_path" | "llm_assessment"
    called_at: datetime = Field(default_factory=datetime.utcnow, index=True)
    input_tokens: int
    output_tokens: int
    total_tokens: int
    cost_usd: float
    model: str = Field(default="claude-sonnet-4-20250514")
