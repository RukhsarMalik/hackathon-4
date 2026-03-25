from __future__ import annotations

from sqlmodel import SQLModel, Field
from sqlalchemy import Column, Text
from datetime import datetime
from typing import Optional


class Chapter(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str
    description: str
    content_markdown: str = Field(sa_column=Column(Text))
    order_num: int = Field(unique=True)
    is_free: bool = Field(default=False)
    estimated_minutes: int
    tags: str  # comma-separated
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ChapterListItem(SQLModel):
    id: int
    title: str
    description: str
    is_free: bool
    order_num: int
    estimated_minutes: int


class ChapterDetail(ChapterListItem):
    content_markdown: str
    tags: str
