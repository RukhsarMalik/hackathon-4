from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from sqlmodel import Session, select, func

from app.database import get_session
from app.dependencies import require_pro_tier
from app.models.user import User
from app.models.hybrid.cost_log import LLMCostLog
from app.config import get_settings
from app.routers.auth import create_access_token, verify_token

# Two routers: usage (pro-gated) and admin (separate admin auth)
usage_router = APIRouter()
admin_router = APIRouter()

_admin_security = HTTPBearer()

ADMIN_TOKEN_ROLE = "admin"


class AdminLoginRequest(BaseModel):
    email: str
    password: str


def require_admin(
    credentials: HTTPAuthorizationCredentials = Depends(_admin_security),
) -> None:
    """Verify the request carries a valid admin JWT."""
    settings = get_settings()
    token = credentials.credentials
    try:
        from jose import jwt as _jwt
        payload = _jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        if payload.get("role") != ADMIN_TOKEN_ROLE:
            raise HTTPException(status_code=403, detail="Admin access required")
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired admin token",
        )


@admin_router.post("/login")
def admin_login(req: AdminLoginRequest):
    """Admin-only login — separate from user login."""
    settings = get_settings()
    if req.email != settings.admin_email or req.password != settings.admin_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"success": False, "message": "Invalid admin credentials", "data": None},
        )
    token = create_access_token({"sub": "admin", "role": ADMIN_TOKEN_ROLE})
    return {
        "success": True,
        "message": "Admin login successful",
        "data": {"token": token, "email": settings.admin_email},
    }


@usage_router.get("/hybrid/my-usage")
def my_usage(
    current_user: User = Depends(require_pro_tier),
    db: Session = Depends(get_session),
):
    settings = get_settings()
    now = datetime.utcnow()
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    requests_today = db.exec(
        select(func.count(LLMCostLog.id)).where(
            LLMCostLog.user_id == current_user.id,
            LLMCostLog.called_at >= today_start,
        )
    ).one() or 0

    tokens_this_month = db.exec(
        select(func.sum(LLMCostLog.total_tokens)).where(
            LLMCostLog.user_id == current_user.id,
            LLMCostLog.called_at >= month_start,
        )
    ).one() or 0

    cost_this_month = db.exec(
        select(func.sum(LLMCostLog.cost_usd)).where(
            LLMCostLog.user_id == current_user.id,
            LLMCostLog.called_at >= month_start,
        )
    ).one() or 0.0

    return {
        "success": True,
        "message": None,
        "data": {
            "requests_today": requests_today,
            "tokens_this_month": tokens_this_month,
            "cost_this_month": cost_this_month,
            "monthly_limit_usd": settings.hybrid_monthly_limit_usd,
            "remaining_usd": max(0.0, settings.hybrid_monthly_limit_usd - cost_this_month),
        },
    }


@admin_router.get("/summary", dependencies=[Depends(require_admin)])
def cost_summary(db: Session = Depends(get_session)):
    all_logs = db.exec(select(LLMCostLog)).all()

    total_requests = len(all_logs)
    total_tokens = sum(l.total_tokens for l in all_logs)
    total_cost_usd = sum(l.cost_usd for l in all_logs)

    by_feature: dict[str, dict] = {}
    for log in all_logs:
        f = log.feature
        if f not in by_feature:
            by_feature[f] = {"feature": f, "requests": 0, "tokens": 0, "cost_usd": 0.0}
        by_feature[f]["requests"] += 1
        by_feature[f]["tokens"] += log.total_tokens
        by_feature[f]["cost_usd"] += log.cost_usd

    by_user: dict[int, dict] = {}
    for log in all_logs:
        uid = log.user_id
        if uid not in by_user:
            by_user[uid] = {"user_id": uid, "requests": 0, "tokens": 0, "cost_usd": 0.0}
        by_user[uid]["requests"] += 1
        by_user[uid]["tokens"] += log.total_tokens
        by_user[uid]["cost_usd"] += log.cost_usd

    by_day: dict[str, dict] = {}
    for log in all_logs:
        day = log.called_at.strftime("%Y-%m-%d")
        if day not in by_day:
            by_day[day] = {"date": day, "requests": 0, "tokens": 0, "cost_usd": 0.0}
        by_day[day]["requests"] += 1
        by_day[day]["tokens"] += log.total_tokens
        by_day[day]["cost_usd"] += log.cost_usd

    return {
        "success": True,
        "message": None,
        "data": {
            "total_requests": total_requests,
            "total_tokens": total_tokens,
            "total_cost_usd": total_cost_usd,
            "by_feature": list(by_feature.values()),
            "by_user": list(by_user.values()),
            "by_day": sorted(by_day.values(), key=lambda d: d["date"], reverse=True),
        },
    }


@admin_router.put("/set-tier/{user_id}", dependencies=[Depends(require_admin)])
def set_user_tier(user_id: int, tier: str, db: Session = Depends(get_session)):
    """Admin: set user tier to free/premium/pro."""
    if tier not in ("free", "premium", "pro"):
        return {"success": False, "message": "tier must be free, premium, or pro", "data": None}
    user = db.get(User, user_id)
    if not user:
        return {"success": False, "message": f"User {user_id} not found", "data": None}
    user.tier = tier
    db.add(user)
    db.commit()
    db.refresh(user)
    return {
        "success": True,
        "message": f"User {user_id} tier set to {tier}",
        "data": {"id": user.id, "email": user.email, "tier": user.tier},
    }


@admin_router.get("/users", dependencies=[Depends(require_admin)])
def list_users(db: Session = Depends(get_session)):
    """Admin: list all users with their tiers."""
    users = db.exec(select(User)).all()
    return {
        "success": True,
        "message": None,
        "data": {
            "users": [
                {"id": u.id, "email": u.email, "full_name": u.full_name, "tier": u.tier}
                for u in users
            ]
        },
    }


@admin_router.get("/user/{user_id}", dependencies=[Depends(require_admin)])
def cost_by_user(user_id: int, db: Session = Depends(get_session)):
    logs = db.exec(
        select(LLMCostLog).where(LLMCostLog.user_id == user_id)
    ).all()

    by_feature: dict[str, dict] = {}
    for log in logs:
        f = log.feature
        if f not in by_feature:
            by_feature[f] = {"feature": f, "requests": 0, "tokens": 0, "cost_usd": 0.0}
        by_feature[f]["requests"] += 1
        by_feature[f]["tokens"] += log.total_tokens
        by_feature[f]["cost_usd"] += log.cost_usd

    return {
        "success": True,
        "message": None,
        "data": {
            "user_id": user_id,
            "total_requests": len(logs),
            "total_cost_usd": sum(l.cost_usd for l in logs),
            "by_feature": list(by_feature.values()),
        },
    }
