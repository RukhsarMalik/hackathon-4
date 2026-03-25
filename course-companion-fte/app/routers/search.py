from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlmodel import Session

from app.database import get_session
from app.models.user import User
from app.routers.auth import get_current_user
from app.services.search_service import search_chapters, search_sections

router = APIRouter()


@router.get("/")
def search(
    q: str = Query(..., min_length=1),
    limit: int = Query(default=5, le=20),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    results = search_chapters(q, limit, session)
    return {
        "success": True,
        "data": {
            "query": q,
            "results": [r.model_dump() for r in results],
            "total": len(results)
        },
        "message": None
    }


@router.get("/sections")
def search_in_chapter(
    q: str = Query(..., min_length=1),
    chapter_id: int = Query(...),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    results = search_sections(q, chapter_id, session)
    return {
        "success": True,
        "data": {
            "query": q,
            "chapter_id": chapter_id,
            "results": [r.model_dump() for r in results],
            "total": len(results)
        },
        "message": None
    }
