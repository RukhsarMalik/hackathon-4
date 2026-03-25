from __future__ import annotations

import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.database import get_session
from app.dependencies import require_pro_tier
from app.models.user import User
from app.models.hybrid.learning_path import LearningPath
from app.services.hybrid.adaptive_path_service import generate_adaptive_path

router = APIRouter()


class GeneratePathRequest:
    def __init__(self, include_reasoning: bool = True):
        self.include_reasoning = include_reasoning


from pydantic import BaseModel


class GeneratePathBody(BaseModel):
    include_reasoning: bool = True


@router.post("/generate")
def generate_path(
    body: GeneratePathBody,
    current_user: User = Depends(require_pro_tier),
    db: Session = Depends(get_session),
):
    path = generate_adaptive_path(current_user.id, body.include_reasoning, db)
    return {
        "success": True,
        "message": None,
        "data": _serialize_path(path),
    }


@router.get("/current")
def get_current_path(
    current_user: User = Depends(require_pro_tier),
    db: Session = Depends(get_session),
):
    path = db.exec(
        select(LearningPath)
        .where(LearningPath.user_id == current_user.id, LearningPath.is_active == True)  # noqa: E712
        .order_by(LearningPath.generated_at.desc())  # type: ignore[arg-type]
    ).first()

    if path is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "success": False,
                "error_code": "no_active_path",
                "message": "No active learning path found. Generate one first.",
                "data": None,
            },
        )
    return {"success": True, "message": None, "data": _serialize_path(path)}


@router.get("/history")
def get_path_history(
    current_user: User = Depends(require_pro_tier),
    db: Session = Depends(get_session),
):
    paths = db.exec(
        select(LearningPath)
        .where(LearningPath.user_id == current_user.id)
        .order_by(LearningPath.generated_at.desc())  # type: ignore[arg-type]
    ).all()
    return {
        "success": True,
        "message": None,
        "data": [_serialize_path(p) for p in paths],
    }


@router.delete("/{path_id}")
def deactivate_path(
    path_id: int,
    current_user: User = Depends(require_pro_tier),
    db: Session = Depends(get_session),
):
    path = db.get(LearningPath, path_id)
    if path is None or path.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "success": False,
                "error_code": "path_not_found",
                "message": f"Learning path {path_id} not found.",
                "data": None,
            },
        )
    path.is_active = False
    db.add(path)
    db.commit()
    return {"success": True, "message": "Learning path deactivated.", "data": None}


def _serialize_path(path: LearningPath) -> dict:
    return {
        "id": path.id,
        "user_id": path.user_id,
        "generated_at": path.generated_at.isoformat(),
        "recommended_path": json.loads(path.recommended_path_json),
        "reasoning": path.reasoning,
        "estimated_completion_days": path.estimated_completion_days,
        "key_focus_areas": json.loads(path.key_focus_areas_json),
        "encouragement": path.encouragement,
        "tokens_used": path.tokens_used,
        "cost_usd": path.cost_usd,
        "model_used": path.model_used,
        "is_active": path.is_active,
    }
