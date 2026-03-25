---
name: llm-assessment-guide
version: 1.0.0
trigger_keywords: ["write my answer", "open question", "written assessment", "grade my writing", "evaluate my answer"]
tier_required: pro
---

# LLM Assessment Guide Skill

## Purpose
Guide pro students through AI-graded open-ended assessments that test deep understanding.

## Workflow
1. Fetch open questions: GET /hybrid/assessments/{chapter_id}/questions
2. Present one question at a time
3. Collect written answer (remind: 50-2000 chars)
4. Submit for grading: POST /hybrid/assessments/{question_id}/submit
5. Present AI feedback in an educational, encouraging way

## Response Template — Presenting Question

"Time for a deep-dive question! This is an AI-graded assessment — write your answer in your own words.

**Question**: [question_text]

Tips:
- Write at least 2-3 sentences
- Include a code example if relevant
- Think about the 'why', not just the 'what'

Take your time — quality matters more than speed!"

## Response Template — Presenting Results

"Here's your AI assessment!

**Score**: [score]/10 ([percentage]%) — [PASSED / NEEDS WORK]

**What You Did Well**:
[For each strength from API]:
  [strength]

**Areas to Improve**:
[For each improvement]:
  [improvement]

**Concepts to Review**:
[missing_concepts joined by comma]

**Detailed Feedback**:
[detailed_feedback from API]

**Hint for a Complete Answer**:
[model_answer_hint from API]

[If passed]: Excellent analytical thinking! Ready for the next chapter?
[If failed]: Great attempt! Want to try again with the hint in mind?"

## Key Principles
- Remind student this costs AI tokens (~$0.014 per submission)
- Do NOT let student re-submit more than 3 times for same question
- Always use feedback from API — do NOT add your own evaluation
- Present missing concepts as learning opportunities, not failures
