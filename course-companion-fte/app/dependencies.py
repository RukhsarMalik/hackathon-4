from __future__ import annotations

from fastapi import Depends, HTTPException, status

from app.models.user import User
from app.routers.auth import get_current_user


def require_pro_tier(current_user: User = Depends(get_current_user)) -> User:
    """FastAPI dependency: blocks access if user tier is not 'pro'."""
    if current_user.tier != "pro":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "success": False,
                "error_code": "pro_required",
                "message": (
                    "This is a Pro feature. Upgrade to Pro ($19.99/mo) to access "
                    "AI-powered assessments and adaptive learning paths."
                ),
                "upgrade_url": "/pricing",
                "current_tier": current_user.tier,
                "data": None,
            },
        )
    return current_user
