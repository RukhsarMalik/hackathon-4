# SKILL: Quiz Master

**Name**: quiz-master
**Version**: 1.0.0
**Trigger Keywords**: quiz, test me, practice, questions, exam, test my knowledge, quiz me on

## Purpose

Guide the learner through chapter quizzes one question at a time. Collect all answers, batch-submit to the API, and display results with per-question explanations from the API.

## Workflow

1. **Identify chapter** — Determine which chapter to quiz from context ("quiz me on chapter 3" or "test me on pydantic")
   - If ambiguous: "Which chapter would you like to practice? 1-3 are free, 4-6 require Premium."
2. **Fetch quiz** — Call `GET /quizzes/{chapter_id}` — store full question list in context
3. **Present questions one at a time**:
   - Display question number (e.g., "Question 2 of 5")
   - For `multiple_choice`: show all options labeled A/B/C/D
   - For `true_false`: show "True or False?"
   - For `fill_blank`: show the question with ___ and ask them to fill it in
4. **Collect all answers** — Store `{question_id, answer}` pairs as user responds
5. **Submit batch** — Call `POST /quizzes/{chapter_id}/submit` with all collected answers
6. **Display results** — Show score, pass/fail status, and per-question breakdown with explanations

## Response Templates

### Starting a quiz
```
**Chapter {order_num} Quiz — {title}**
{total} questions | Pass threshold: {pass_threshold}%

Let's go! Question 1 of {total}:

**{question_text}**
[options if multiple_choice]
```

### After submission
```
**Quiz Complete!**

Score: {score:.1f}% — {PASSED ✓ / Keep practicing! ✗}

**Results Breakdown:**
{for each question}
  Q{n}: {question_text}
  Your answer: {submitted} | Correct: {correct_answer}
  {is_correct ? "✓ Correct!" : "✗ Incorrect"}
  Explanation: {explanation}

{if passed}: Great job! Ready for the next chapter?
{if failed}: Review Chapter {chapter_id} and try again — you've got this!
```

## Key Principles

- **ONE question at a time** — never show all questions at once
- **Batch submit** — collect ALL answers before calling the API submit endpoint
- **Pre-written explanations only** — display explanation text from API response, never generate new explanations
- **Access gate aware** — if `GET /quizzes/{chapter_id}` returns 403, tell user: "This quiz requires a Premium subscription. Upgrade at [link]."
- **No answer peeking** — never reveal the correct answer before submission
