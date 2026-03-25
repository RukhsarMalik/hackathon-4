from __future__ import annotations

from datetime import datetime

from fastapi import HTTPException, status
from sqlmodel import Session, select, func

from app.models.hybrid.cost_log import LLMCostLog
from app.config import get_settings


def log_cost(
    user_id: int,
    feature: str,
    input_tokens: int,
    output_tokens: int,
    cost_usd: float,
    db: Session,
) -> LLMCostLog:
    """Insert a cost log entry for an LLM call."""
    settings = get_settings()
    entry = LLMCostLog(
        user_id=user_id,
        feature=feature,
        input_tokens=input_tokens,
        output_tokens=output_tokens,
        total_tokens=input_tokens + output_tokens,
        cost_usd=cost_usd,
        model=settings.llm_model,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


def check_cost_limit(user_id: int, db: Session, limit_usd: float | None = None) -> None:
    """Raise 429 if the user has exceeded their monthly LLM cost limit.

    Must be called BEFORE making the LLM API call.
    """
    settings = get_settings()
    if limit_usd is None:
        limit_usd = settings.hybrid_monthly_limit_usd

    month_start = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    monthly_cost = db.exec(
        select(func.sum(LLMCostLog.cost_usd)).where(
            LLMCostLog.user_id == user_id,
            LLMCostLog.called_at >= month_start,
        )
    ).one()

    if (monthly_cost or 0.0) >= limit_usd:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail={
                "success": False,
                "error_code": "monthly_limit_exceeded",
                "message": "You've used your monthly AI quota. Resets on the 1st.",
                "used_usd": monthly_cost or 0.0,
                "limit_usd": limit_usd,
                "data": None,
            },
        )
