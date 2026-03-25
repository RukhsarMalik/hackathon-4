from __future__ import annotations

import json
import re

import openai
from fastapi import HTTPException, status
from sqlmodel import Session

from app.config import get_settings
from app.models.hybrid.llm_assessment import OpenQuestion, LLMAssessmentAttempt
from app.services.hybrid.llm_cost_tracker import check_cost_limit, log_cost


LLM_ASSESSMENT_PROMPT = """You are an expert Python instructor evaluating a student's written answer.

## Question:
{question_text}

## Expected Key Concepts (grading rubric):
{rubric_json}

## Student's Answer:
{student_answer}

## Your Task:
Evaluate this answer fairly and thoroughly. Return ONLY valid JSON:

{{
  "score": 7.5,
  "max_score": 10,
  "passed": true,
  "strengths": [
    "Correctly explained type hints syntax",
    "Good use of practical example"
  ],
  "improvements": [
    "Did not mention Optional type",
    "Missing explanation of Union types"
  ],
  "missing_concepts": ["Optional", "Union", "TypeVar"],
  "detailed_feedback": "Your answer shows a solid understanding of basic type hints. You correctly identified that type hints improve code readability and IDE support. However, to achieve full marks, you should also cover Optional types for nullable values and Union types for parameters that accept multiple types.",
  "model_answer_hint": "A complete answer should cover: basic syntax (variable: type), function annotations (def func(x: int) -> str), Optional for nullable values, and the benefits for tooling support."
}}

## Grading Rules:
- Score on scale 0-10 (can use decimals like 7.5)
- passed = score >= 7.0 (70% of 10)
- Be encouraging but honest
- Identify specific missing concepts by name
- Hint should guide without giving full answer
- Keep detailed_feedback under 150 words
"""


def grade_assessment(
    question_id: int,
    student_answer: str,
    user_id: int,
    db: Session,
) -> LLMAssessmentAttempt:
    settings = get_settings()

    question = db.get(OpenQuestion, question_id)
    if question is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "success": False,
                "error_code": "question_not_found",
                "message": f"Open question {question_id} not found.",
                "data": None,
            },
        )

    # Pre-call cost limit check
    check_cost_limit(user_id, db, settings.hybrid_monthly_limit_usd)

    prompt = LLM_ASSESSMENT_PROMPT.format(
        question_text=question.question_text,
        rubric_json=question.rubric,
        student_answer=student_answer,
    )

    client = openai.OpenAI(api_key=settings.openai_api_key)
    message = client.chat.completions.create(
        model=settings.llm_model,
        max_tokens=settings.llm_max_tokens_assessment,
        messages=[{"role": "user", "content": prompt}],
    )

    response_text = message.choices[0].message.content or ""
    try:
        result = json.loads(response_text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", response_text, re.DOTALL)
        if match:
            result = json.loads(match.group())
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

    log_cost(user_id, "llm_assessment", input_tokens, output_tokens, cost, db)

    score = float(result.get("score", 0))
    attempt = LLMAssessmentAttempt(
        user_id=user_id,
        question_id=question_id,
        student_answer=student_answer,
        score=score,
        max_score=10.0,
        percentage=score / 10.0 * 100,
        passed=result.get("passed", score >= 7.0),
        strengths=json.dumps(result.get("strengths", [])),
        improvements=json.dumps(result.get("improvements", [])),
        missing_concepts=json.dumps(result.get("missing_concepts", [])),
        detailed_feedback=result.get("detailed_feedback", ""),
        model_answer_hint=result.get("model_answer_hint", ""),
        tokens_used=input_tokens + output_tokens,
        cost_usd=cost,
        model_used=settings.llm_model,
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return attempt
