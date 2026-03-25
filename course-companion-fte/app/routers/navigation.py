from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlmodel import Session

from app.database import get_session
from app.models.user import User
from app.routers.auth import get_current_user
from app.services.content_service import get_next_chapter, get_previous_chapter, get_related_chapters

router = APIRouter()


@router.get("/{chapter_id}/next")
def next_chapter(
    chapter_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    next_ch, is_last = get_next_chapter(chapter_id, session)
    data = None
    if next_ch:
        data = {
            "id": next_ch.id, "title": next_ch.title, "description": next_ch.description,
            "is_free": next_ch.is_free, "order_num": next_ch.order_num,
            "estimated_minutes": next_ch.estimated_minutes
        }
    return {
        "success": True,
        "data": data,
        "is_last": is_last,
        "message": "You've reached the last chapter!" if is_last else None
    }


@router.get("/{chapter_id}/previous")
def previous_chapter(
    chapter_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    prev_ch, is_first = get_previous_chapter(chapter_id, session)
    data = None
    if prev_ch:
        data = {
            "id": prev_ch.id, "title": prev_ch.title, "description": prev_ch.description,
            "is_free": prev_ch.is_free, "order_num": prev_ch.order_num,
            "estimated_minutes": prev_ch.estimated_minutes
        }
    return {
        "success": True,
        "data": data,
        "is_first": is_first,
        "message": "You're at the beginning of the course!" if is_first else None
    }


@router.get("/{chapter_id}/related")
def related_chapters(
    chapter_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    related = get_related_chapters(chapter_id, session)
    return {
        "success": True,
        "data": {
            "related": [
                {
                    "id": c.id, "title": c.title, "description": c.description,
                    "is_free": c.is_free, "order_num": c.order_num,
                    "estimated_minutes": c.estimated_minutes
                }
                for c in related
            ]
        },
        "message": None
    }
