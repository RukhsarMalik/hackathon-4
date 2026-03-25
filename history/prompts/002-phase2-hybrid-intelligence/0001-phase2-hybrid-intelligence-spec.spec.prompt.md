---
id: "0001"
title: Phase 2 Hybrid Intelligence Spec
stage: spec
date: 2026-03-24
surface: agent
model: claude-sonnet-4-6
feature: 002-phase2-hybrid-intelligence
branch: 002-phase2-hybrid-intelligence
user: rukhsarmalik
command: /sp.specify
labels: ["phase2", "hybrid-intelligence", "adaptive-path", "llm-assessment", "pro-tier", "cost-tracking"]
links:
  spec: specs/002-phase2-hybrid-intelligence/spec.md
  ticket: "null"
  adr: "null"
  pr: "null"
files:
  - specs/002-phase2-hybrid-intelligence/spec.md
  - specs/002-phase2-hybrid-intelligence/checklists/requirements.md
  - history/prompts/002-phase2-hybrid-intelligence/0001-phase2-hybrid-intelligence-spec.spec.prompt.md
tests:
  - "null"
---

## Prompt

# Course Companion FTE — Phase 2 Spec Prompt

# Hybrid Intelligence (Premium Features)

Phase 2 builds on Phase 1's Zero-Backend-LLM FastAPI backend. Add exactly 2 hybrid intelligence features:

1. Adaptive Learning Path (Feature A): Analyzes student quiz scores, completed chapters, time spent, and weak areas — generates a personalized learning path using Claude Sonnet reasoning. Pro users only, user-initiated.

2. LLM-Graded Assessments (Feature B): Evaluates free-form written answers to open-ended Python questions with detailed rubric-based feedback from Claude Sonnet. Pro users only, user-initiated.

Phase 2 rules:
- Phase 1 code must NOT be broken
- Max 2 LLM-powered features
- Pro users only (tier = "pro")
- User-initiated (no auto-trigger)
- Cost tracked (every LLM call logged)
- Clearly isolated (/hybrid/* routes, separate services)

Key requirements include: new DB models (LearningPath, OpenQuestion, LLMAssessmentAttempt, LLMCostLog), pro tier guard dependency, cost tracking with $5/month limit per user, admin cost endpoints, seed data (open questions), 2 new SKILL.md files, phase2_cost_analysis.md, and full test coverage for all hybrid features.

## Response snapshot

Created feature specification at `specs/002-phase2-hybrid-intelligence/spec.md` with:
- 5 user stories covering: adaptive path generation, LLM assessment grading, non-pro gate enforcement, pro usage stats, admin cost dashboard
- 26 functional requirements spanning pro gate, Feature A (10 reqs), Feature B (5 reqs), cost tracking (5 reqs), isolation/non-regression (3 reqs), seed data/docs (3 reqs)
- 4 key entities: LearningPath, OpenQuestion, LLMAssessmentAttempt, LLMCostLog
- 10 measurable success criteria including 100% pro gate enforcement, zero regression on Phase 1 tests, cost guard fires before LLM call
- Edge cases, assumptions, constraints, non-goals, and dependencies documented
- Quality checklist at `specs/002-phase2-hybrid-intelligence/checklists/requirements.md` — all items pass

## Outcome

- ✅ Impact: Full Phase 2 spec created; ready for /sp.plan
- 🧪 Tests: No tests run at spec stage
- 📁 Files: specs/002-phase2-hybrid-intelligence/spec.md, checklists/requirements.md
- 🔁 Next prompts: /sp.plan or /sp.clarify if further refinement needed
- 🧠 Reflection: Spec is comprehensive and covers all hackathon scoring criteria (Hybrid Feature Value, Cost Justification, Architecture Separation, Premium Gating)

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): Spec quality checklist — all items PASS
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Run /sp.plan to generate architecture decisions
