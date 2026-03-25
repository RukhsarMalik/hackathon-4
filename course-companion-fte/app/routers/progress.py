from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from pydantic import BaseModel
from typing import Optional

from app.database import get_session
from app.models.user import User
from app.models.progress import UserProgress
from app.models.chapter import Chapter
from app.routers.auth import get_current_user
from app.services.progress_service import mark_chapter, log_session, get_stats
from app.services.access_service import can_access_chapter

router = APIRouter()


class MarkChapterRequest(BaseModel):
    is_completed: bool


class SessionRequest(BaseModel):
    duration_minutes: int
    chapter_id: Optional[int] = None


def check_self(user_id: int, current_user: User) -> None:
    if user_id != current_user.id:
        raise HTTPException(status_code=403, detail={
            "success": False, "error_code": "forbidden",
            "message": "You can only view your own progress.", "data": None
        })


@router.get("/{user_id}")
def get_progress(
    user_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    check_self(user_id, current_user)
    progress_list = list(session.exec(
        select(UserProgress).where(UserProgress.user_id == user_id)
    ).all())
    chapters = list(session.exec(select(Chapter)).all())
    chapter_map = {c.id: c for c in chapters}
    data = []
    for p in progress_list:
        ch = chapter_map.get(p.chapter_id)
        data.append({
            "chapter_id": p.chapter_id,
            "chapter_title": ch.title if ch else "Unknown",
            "is_completed": p.is_completed,
            "completed_at": p.completed_at.isoformat() if p.completed_at else None,
            "time_spent_minutes": p.time_spent_minutes
        })
    return {"success": True, "data": {"user_id": user_id, "chapters": data}, "message": None}


@router.put("/{user_id}/chapters/{chapter_id}")
def update_chapter_progress(
    user_id: int,
    chapter_id: int,
    req: MarkChapterRequest,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    check_self(user_id, current_user)
    chapter = session.get(Chapter, chapter_id)
    if chapter and not can_access_chapter(current_user, chapter):
        raise HTTPException(status_code=403, detail={
            "success": False, "error_code": "upgrade_required",
            "message": "You must have access to a chapter to mark it complete.", "data": None
        })
    progress = mark_chapter(user_id, chapter_id, req.is_completed, session)
    return {
        "success": True,
        "data": {
            "chapter_id": chapter_id,
            "is_completed": progress.is_completed,
            "completed_at": progress.completed_at.isoformat() if progress.completed_at else None
        },
        "message": "Chapter marked as complete!" if req.is_completed else "Chapter marked as incomplete."
    }


@router.get("/{user_id}/stats")
def get_progress_stats(
    user_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    check_self(user_id, current_user)
    stats = get_stats(user_id, current_user.tier, session)
    return {"success": True, "data": stats.model_dump(), "message": None}


@router.post("/{user_id}/session", status_code=201)
def log_study_session(
    user_id: int,
    req: SessionRequest,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    check_self(user_id, current_user)
    study_session = log_session(user_id, req.duration_minutes, req.chapter_id, session)
    return {
        "success": True,
        "data": {
            "session_id": study_session.id,
            "date": str(study_session.date),
            "duration_minutes": study_session.duration_minutes,
            "chapter_id": study_session.chapter_id
        },
        "message": "Study session logged!"
    }
