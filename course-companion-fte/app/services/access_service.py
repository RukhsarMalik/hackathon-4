from __future__ import annotations

from sqlmodel import Session, select
from app.models.user import User
from app.models.chapter import Chapter
from app.models.quiz import Quiz
from pydantic import BaseModel
from typing import Optional

TIER_ACCESS = {
    "free":    {"max_chapter_order": 3, "hybrid_enabled": False},
    "premium": {"max_chapter_order": 999, "hybrid_enabled": False},
    "pro":     {"max_chapter_order": 999, "hybrid_enabled": True},
}


class AccessCheck(BaseModel):
    allowed: bool
    reason: Optional[str] = None
    upgrade_message: Optional[str] = None


class TierInfo(BaseModel):
    user_id: int
    tier: str
    max_chapter_order: int
    hybrid_enabled: bool
    accessible_chapters: int
    total_chapters: int
    upgrade_options: list[dict]


def can_access_chapter(user: User, chapter: Chapter) -> bool:
    limits = TIER_ACCESS.get(user.tier, TIER_ACCESS["free"])
    return chapter.order_num <= limits["max_chapter_order"]


def check_resource_access(user: User, resource_type: str, resource_id: int, session: Session) -> AccessCheck:
    if resource_type == "chapter":
        chapter = session.get(Chapter, resource_id)
        if not chapter:
            return AccessCheck(allowed=False, reason="not_found")
        if can_access_chapter(user, chapter):
            return AccessCheck(allowed=True)
        return AccessCheck(
            allowed=False,
            reason="upgrade_required",
            upgrade_message=f"Chapter {chapter.order_num} is available with a Premium subscription ($9.99/mo). Upgrade to unlock all 6 chapters!"
        )
    elif resource_type == "quiz":
        quiz = session.get(Quiz, resource_id)
        if not quiz:
            return AccessCheck(allowed=False, reason="not_found")
        chapter = session.get(Chapter, quiz.chapter_id)
        if not chapter or can_access_chapter(user, chapter):
            return AccessCheck(allowed=True)
        return AccessCheck(
            allowed=False,
            reason="upgrade_required",
            upgrade_message="This quiz requires a Premium subscription."
        )
    return AccessCheck(allowed=False, reason="invalid_resource_type")


def get_tier_info(user: User, session: Session) -> TierInfo:
    limits = TIER_ACCESS.get(user.tier, TIER_ACCESS["free"])
    all_chapters = session.exec(select(Chapter)).all()
    accessible = sum(1 for c in all_chapters if c.order_num <= limits["max_chapter_order"])
    upgrade_options: list[dict] = []
    if user.tier == "free":
        upgrade_options = [
            {"tier": "premium", "price": "$9.99/mo", "benefit": "All 6 chapters + all quizzes"},
            {"tier": "pro", "price": "$19.99/mo", "benefit": "All Premium features + Adaptive Learning"}
        ]
    elif user.tier == "premium":
        upgrade_options = [
            {"tier": "pro", "price": "$19.99/mo", "benefit": "Adaptive Learning + AI Assessments"}
        ]
    return TierInfo(
        user_id=user.id,
        tier=user.tier,
        max_chapter_order=limits["max_chapter_order"],
        hybrid_enabled=limits["hybrid_enabled"],
        accessible_chapters=accessible,
        total_chapters=len(all_chapters),
        upgrade_options=upgrade_options
    )
