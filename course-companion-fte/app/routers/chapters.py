from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlmodel import Session

from app.database import get_session
from app.models.user import User
from app.routers.auth import get_current_user
from app.services.content_service import list_chapters, get_chapter, get_chapter_summary

router = APIRouter()


@router.get("/")
def list_all_chapters(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    chapters = list_chapters(session)
    return {
        "success": True,
        "data": {
            "chapters": [
                {
                    "id": c.id, "title": c.title, "description": c.description,
                    "is_free": c.is_free, "order_num": c.order_num,
                    "estimated_minutes": c.estimated_minutes
                }
                for c in chapters
            ]
        },
        "message": None
    }


@router.get("/{chapter_id}")
def get_chapter_detail(
    chapter_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    chapter = get_chapter(chapter_id, current_user, session)
    return {
        "success": True,
        "data": {
            "id": chapter.id, "title": chapter.title, "description": chapter.description,
            "content_markdown": chapter.content_markdown, "is_free": chapter.is_free,
            "order_num": chapter.order_num, "estimated_minutes": chapter.estimated_minutes,
            "tags": chapter.tags
        },
        "message": None
    }


@router.get("/{chapter_id}/summary")
def get_chapter_summary_endpoint(
    chapter_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    chapter = get_chapter_summary(chapter_id, current_user, session)
    return {
        "success": True,
        "data": {
            "id": chapter.id, "title": chapter.title, "description": chapter.description,
            "is_free": chapter.is_free, "order_num": chapter.order_num,
            "estimated_minutes": chapter.estimated_minutes
        },
        "message": None
    }
