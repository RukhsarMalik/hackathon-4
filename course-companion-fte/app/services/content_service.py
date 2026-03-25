from __future__ import annotations

from fastapi import HTTPException, status
from sqlmodel import Session, select
from app.models.chapter import Chapter
from app.models.user import User
from app.services.access_service import can_access_chapter


def list_chapters(session: Session) -> list[Chapter]:
    return list(session.exec(select(Chapter).order_by(Chapter.order_num)).all())


def get_chapter(chapter_id: int, user: User, session: Session) -> Chapter:
    chapter = session.get(Chapter, chapter_id)
    if not chapter:
        raise HTTPException(status_code=404, detail={
            "success": False, "error_code": "chapter_not_found",
            "message": "Chapter not found.", "data": None
        })
    if not can_access_chapter(user, chapter):
        raise HTTPException(status_code=403, detail={
            "success": False, "error_code": "upgrade_required",
            "message": "This chapter is available for Premium users. Upgrade to unlock all 6 chapters!",
            "data": None
        })
    return chapter


def get_chapter_summary(chapter_id: int, user: User, session: Session) -> Chapter:
    return get_chapter(chapter_id, user, session)


def get_next_chapter(chapter_id: int, session: Session) -> tuple[Chapter | None, bool]:
    chapter = session.get(Chapter, chapter_id)
    if not chapter:
        raise HTTPException(status_code=404, detail={
            "success": False, "error_code": "chapter_not_found",
            "message": "Chapter not found.", "data": None
        })
    next_ch = session.exec(
        select(Chapter).where(Chapter.order_num == chapter.order_num + 1)
    ).first()
    return next_ch, next_ch is None


def get_previous_chapter(chapter_id: int, session: Session) -> tuple[Chapter | None, bool]:
    chapter = session.get(Chapter, chapter_id)
    if not chapter:
        raise HTTPException(status_code=404, detail={
            "success": False, "error_code": "chapter_not_found",
            "message": "Chapter not found.", "data": None
        })
    prev_ch = session.exec(
        select(Chapter).where(Chapter.order_num == chapter.order_num - 1)
    ).first()
    return prev_ch, prev_ch is None


def get_related_chapters(chapter_id: int, session: Session) -> list[Chapter]:
    chapter = session.get(Chapter, chapter_id)
    if not chapter:
        return []
    all_chapters = session.exec(select(Chapter).where(Chapter.id != chapter_id)).all()
    current_tags = {t.strip().lower() for t in chapter.tags.split(",") if t.strip()}
    scored: list[tuple[Chapter, int]] = []
    for ch in all_chapters:
        other_tags = {t.strip().lower() for t in ch.tags.split(",") if t.strip()}
        overlap = len(current_tags & other_tags)
        if overlap > 0:
            scored.append((ch, overlap))
    scored.sort(key=lambda x: x[1], reverse=True)
    return [ch for ch, _ in scored[:3]]
