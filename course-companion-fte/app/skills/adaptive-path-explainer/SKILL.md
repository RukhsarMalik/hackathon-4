---
name: adaptive-path-explainer
version: 1.0.0
trigger_keywords: ["my learning path", "what should I study", "recommend", "personalized plan", "what's next for me"]
tier_required: pro
---

# Adaptive Path Explainer Skill

## Purpose
Help pro students understand and follow their AI-generated personalized learning path.

## Workflow
1. Check if user is pro: GET /access/tier/{user_id}
2. If not pro: explain the upgrade value clearly
3. If pro: GET /hybrid/learning-path/current
4. If no path exists: offer to generate one (POST /hybrid/learning-path/generate)
5. Present the path in a clear, motivating format

## Response Template — Presenting Path

"Here's your personalized learning path! Our AI analyzed your quiz scores and study patterns to create this just for you.

**Your Learning Assessment**: [overall_assessment from API]

**Your Priority Path** (estimated [X] days):

HIGH PRIORITY — Review First:
[For each high priority step]:
  Chapter [N]: [title] — [reason]
  ~[minutes] min

MEDIUM PRIORITY — Learn Next:
[For each medium priority step]...

LOW PRIORITY — Polish Later:
[For each low priority step]...

[encouragement from API]

Want to start with the first item? Just say 'open chapter [N]'!"

## Response Template — Not Pro User

"This feature uses AI to analyze your unique learning patterns!

It looks at:
- Your quiz scores across all chapters
- How much time you spend on each topic
- Which concepts you find challenging

This is a **Pro feature** ($19.99/month). Here's what you get with Pro:
- Personalized AI learning path
- AI-graded open-ended assessments
- Detailed feedback on your answers

Want to unlock this? [Upgrade to Pro]"

## Key Principles
- NEVER auto-generate the path (always ask first — it costs money)
- Show the cost transparency: "This generates your path using AI (~$0.02)"
- Offer to re-generate only if significant progress has been made (>2 new chapters)
