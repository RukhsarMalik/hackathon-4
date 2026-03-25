from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session

from app.database import get_session
from app.models.user import User
from app.routers.auth import get_current_user
from app.services.access_service import check_resource_access, get_tier_info

router = APIRouter()


def check_self_access(user_id: int, current_user: User) -> None:
    if user_id != current_user.id:
        raise HTTPException(status_code=403, detail={
            "success": False, "error_code": "forbidden",
            "message": "You can only view your own tier information.", "data": None
        })


@router.get("/check/{user_id}/{resource_type}/{resource_id}")
def check_access(
    user_id: int,
    resource_type: str,
    resource_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    check_self_access(user_id, current_user)
    if resource_type not in ("chapter", "quiz"):
        raise HTTPException(status_code=400, detail={
            "success": False, "error_code": "invalid_resource_type",
            "message": "resource_type must be 'chapter' or 'quiz'.", "data": None
        })
    result = check_resource_access(current_user, resource_type, resource_id, session)
    if result.reason == "not_found":
        raise HTTPException(status_code=404, detail={
            "success": False, "error_code": "resource_not_found",
            "message": "The requested resource was not found.", "data": None
        })
    return {"success": True, "data": result.model_dump(), "message": None}


@router.get("/tier/{user_id}")
def get_tier(
    user_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    check_self_access(user_id, current_user)
    tier_info = get_tier_info(current_user, session)
    return {"success": True, "data": tier_info.model_dump(), "message": None}
