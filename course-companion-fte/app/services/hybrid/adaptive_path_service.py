from __future__ import annotations

import json
import re

import openai
from fastapi import HTTPException, status
from sqlmodel import Session, select

from app.config import get_settings
from app.models.chapter import Chapter
from app.models.quiz import Quiz, QuizAttempt
from app.models.progress import UserProgress, StudySession
from app.models.hybrid.learning_path import LearningPath
from app.services.hybrid.llm_cost_tracker import check_cost_limit, log_cost


ADAPTIVE_PATH_PROMPT = """You are an expert educational coach analyzing a student's learning data for a Modern Python with Typing course.

## Student's Current Data:
- Chapters Completed: {completed_chapters}
- Quiz Scores by Chapter: {quiz_scores}
- Time Spent per Chapter (minutes): {time_per_chapter}
- Weak Areas (score < 70%): {weak_areas}
- Total Available Chapters: {all_chapters}

## Course Structure:
{course_structure}

## Your Task:
Generate a personalized learning path. Return ONLY valid JSON in this exact format:

{{
  "recommended_path": [
    {{
      "step": 1,
      "action": "review|learn|practice|skip",
      "chapter_id": 3,
      "chapter_title": "Pydantic for Data Validation",
      "reason": "Your score was 55% - needs review before moving forward",
      "estimated_minutes": 45,
      "priority": "high|medium|low"
    }}
  ],
  "overall_assessment": "Brief 2-sentence assessment of student's current level",
  "estimated_completion_days": 7,
  "key_focus_areas": ["area1", "area2"],
  "encouragement": "One personalized motivational message"
}}

Rules:
- Include ALL remaining chapters in the path
- Prioritize weak areas (score < 70%) as "review" with high priority
- Skip chapters already completed with score > 85%
- Order by pedagogical dependency (prerequisites first)
- Be specific and actionable in reasons
"""


def get_user_quiz_scores(user_id: int, db: Session) -> dict[int, float]:
    """Return latest quiz score per chapter for the user (0-100 scale)."""
    attempts = db.exec(
        select(QuizAttempt, Quiz)
        .join(Quiz, QuizAttempt.quiz_id == Quiz.id)
        .where(QuizAttempt.user_id == user_id)
        .order_by(QuizAttempt.submitted_at.desc())  # type: ignore[arg-type]
    ).all()

    scores: dict[int, float] = {}
    for attempt, quiz in attempts:
        if quiz.chapter_id not in scores:
            scores[quiz.chapter_id] = attempt.score
    return scores


def get_completed_chapters(user_id: int, db: Session) -> list[int]:
    """Return list of chapter IDs the user has marked as completed."""
    progresses = db.exec(
        select(UserProgress).where(
            UserProgress.user_id == user_id,
            UserProgress.is_completed == True,  # noqa: E712
        )
    ).all()
    return [p.chapter_id for p in progresses]


def get_time_per_chapter(user_id: int, db: Session) -> dict[int, int]:
    """Return total study minutes per chapter_id for the user."""
    sessions = db.exec(
        select(StudySession).where(
            StudySession.user_id == user_id,
            StudySession.chapter_id != None,  # noqa: E711
        )
    ).all()

    time_map: dict[int, int] = {}
    for s in sessions:
        cid = s.chapter_id
        if cid is not None:
            time_map[cid] = time_map.get(cid, 0) + s.duration_minutes
    return time_map


def format_course_structure(chapters: list[Chapter]) -> str:
    lines = []
    for ch in sorted(chapters, key=lambda c: c.order_num):
        lines.append(f"  Chapter {ch.order_num} (id={ch.id}): {ch.title}")
    return "\n".join(lines)


def generate_adaptive_path(
    user_id: int,
    include_reasoning: bool,
    db: Session,
) -> LearningPath:
    settings = get_settings()

    # Pre-call cost limit check
    check_cost_limit(user_id, db, settings.hybrid_monthly_limit_usd)

    # Gather student data from Phase 1 DB
    quiz_scores = get_user_quiz_scores(user_id, db)
    completed = get_completed_chapters(user_id, db)
    time_spent = get_time_per_chapter(user_id, db)
    weak_areas = [cid for cid, score in quiz_scores.items() if score < 70]
    all_chapters = db.exec(select(Chapter)).all()

    prompt = ADAPTIVE_PATH_PROMPT.format(
        completed_chapters=completed,
        quiz_scores=quiz_scores,
        time_per_chapter=time_spent,
        weak_areas=weak_areas,
        all_chapters=len(all_chapters),
        course_structure=format_course_structure(all_chapters),
    )

    client = openai.OpenAI(api_key=settings.openai_api_key)
    message = client.chat.completions.create(
        model=settings.llm_model,
        max_tokens=settings.llm_max_tokens_path,
        messages=[{"role": "user", "content": prompt}],
    )

    response_text = message.choices[0].message.content or ""
    try:
        path_data = json.loads(response_text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", response_text, re.DOTALL)
        if match:
            path_data = json.loads(match.group())
        else:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail={
                    "success": False,
                    "error_code": "ai_parse_error",
                    "message": "AI service returned an unparseable response.",
                    "data": None,
                },
            )

    input_tokens = message.usage.prompt_tokens
    output_tokens = message.usage.completion_tokens
    # gpt-4o pricing: $2.50/1M input, $10.00/1M output
    cost = (input_tokens * 0.0000025) + (output_tokens * 0.00001)

    log_cost(user_id, "adaptive_path", input_tokens, output_tokens, cost, db)

    learning_path = LearningPath(
        user_id=user_id,
        quiz_scores_json=json.dumps(quiz_scores),
        completed_chapters_json=json.dumps(completed),
        weak_areas_json=json.dumps(weak_areas),
        recommended_path_json=json.dumps(path_data.get("recommended_path", [])),
        reasoning=path_data.get("overall_assessment", "") if include_reasoning else "",
        estimated_completion_days=path_data.get("estimated_completion_days", 0),
        key_focus_areas_json=json.dumps(path_data.get("key_focus_areas", [])),
        encouragement=path_data.get("encouragement", ""),
        tokens_used=input_tokens + output_tokens,
        cost_usd=cost,
        model_used=settings.llm_model,
    )
    db.add(learning_path)
    db.commit()
    db.refresh(learning_path)
    return learning_path
