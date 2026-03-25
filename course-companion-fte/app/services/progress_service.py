from __future__ import annotations

from datetime import date, timedelta, datetime
from fastapi import HTTPException
from sqlmodel import Session, select
from app.models.progress import UserProgress, StudySession, ProgressStats
from app.models.chapter import Chapter
from app.services.access_service import TIER_ACCESS


def mark_chapter(user_id: int, chapter_id: int, is_completed: bool, session: Session) -> UserProgress:
    progress = session.exec(
        select(UserProgress).where(
            UserProgress.user_id == user_id,
            UserProgress.chapter_id == chapter_id
        )
    ).first()
    if progress:
        progress.is_completed = is_completed
        if is_completed and progress.completed_at is None:
            progress.completed_at = datetime.utcnow()
        elif not is_completed:
            progress.completed_at = None
    else:
        progress = UserProgress(
            user_id=user_id, chapter_id=chapter_id,
            is_completed=is_completed,
            completed_at=datetime.utcnow() if is_completed else None
        )
        session.add(progress)
    session.commit()
    session.refresh(progress)
    return progress


def log_session(user_id: int, duration_minutes: int, chapter_id: int | None, session: Session) -> StudySession:
    if duration_minutes < 1:
        raise HTTPException(status_code=400, detail={
            "success": False, "error_code": "invalid_duration",
            "message": "Session duration must be at least 1 minute.", "data": None
        })
    study_session = StudySession(
        user_id=user_id,
        duration_minutes=duration_minutes,
        chapter_id=chapter_id
    )
    session.add(study_session)
    session.commit()
    session.refresh(study_session)
    return study_session


def calculate_streak(sessions: list[StudySession]) -> int:
    if not sessions:
        return 0
    session_dates = sorted({s.date for s in sessions}, reverse=True)
    today = date.today()
    yesterday = today - timedelta(days=1)
    # Streak must start from today or yesterday
    if session_dates[0] < yesterday:
        return 0
    streak = 0
    expected = session_dates[0]
    for d in session_dates:
        if d == expected:
            streak += 1
            expected = expected - timedelta(days=1)
        elif d < expected:
            break
    return streak


def get_stats(user_id: int, user_tier: str, session: Session) -> ProgressStats:
    limits = TIER_ACCESS.get(user_tier, TIER_ACCESS["free"])
    all_chapters = list(session.exec(select(Chapter)).all())
    accessible = [c for c in all_chapters if c.order_num <= limits["max_chapter_order"]]
    total_accessible = len(accessible)
    completed_progress = list(session.exec(
        select(UserProgress).where(
            UserProgress.user_id == user_id,
            UserProgress.is_completed == True  # noqa: E712
        )
    ).all())
    accessible_ids = {c.id for c in accessible}
    completed_accessible = sum(1 for p in completed_progress if p.chapter_id in accessible_ids)
    completion_pct = (completed_accessible / total_accessible * 100) if total_accessible > 0 else 0.0
    all_sessions = list(session.exec(
        select(StudySession).where(StudySession.user_id == user_id)
    ).all())
    streak = calculate_streak(all_sessions)
    total_time = sum(s.duration_minutes for s in all_sessions)
    return ProgressStats(
        user_id=user_id,
        completion_percentage=round(completion_pct, 1),
        chapters_completed=completed_accessible,
        total_accessible_chapters=total_accessible,
        current_streak=streak,
        total_study_time_minutes=total_time
    )
