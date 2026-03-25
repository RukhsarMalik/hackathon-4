<!--
SYNC IMPACT REPORT
==================
Version change: (new) → 1.0.0
Modified principles: N/A (initial constitution)
Added sections:
  - Core Principles (6 principles)
  - Technical Stack
  - Quality Gates & Disqualification
  - Governance
Templates reviewed:
  - .specify/templates/plan-template.md ✅ (Constitution Check section aligns)
  - .specify/templates/spec-template.md ✅ (user stories + acceptance criteria align)
  - .specify/templates/tasks-template.md ✅ (phased structure aligns with Phase 1/2/3)
Follow-up TODOs:
  - TODO(COURSE_TOPIC): Team must select ONE course topic (A/B/C/D) before first spec
  - TODO(HYBRID_FEATURES): Team must select up to 2 Phase 2 hybrid features before Phase 2 spec
-->

# Course Companion FTE Constitution

## Core Principles

### I. Zero-Backend-LLM Default (NON-NEGOTIABLE)

In Phase 1, the backend MUST perform ZERO LLM inference. All AI reasoning,
explanation, tutoring, and content adaptation MUST happen inside the ChatGPT
App. The backend is purely deterministic: it serves content verbatim from
Cloudflare R2, tracks progress with rule-based logic, grades quizzes against
answer keys, and enforces access control.

**Non-negotiable rules:**
- Backend MUST NOT contain any LLM API calls (OpenAI, Anthropic, or any model provider)
- Backend MUST NOT contain RAG summarization, prompt orchestration, or agent loops
- Content generation MUST be pre-generated; no on-the-fly synthesis in the backend
- Violation of this principle = immediate disqualification from Phase 1 scoring

**Rationale:** Near-zero marginal cost per user, predictable scaling to 100k+
users, and correctness through source-grounded responses. Hybrid complexity
should only be introduced where value is proven and cost-justified.

### II. Hybrid Intelligence is Premium-Only

Phase 2 backend LLM features MUST be feature-scoped, user-initiated,
premium-gated (paid users only), isolated to separate API routes, and
cost-tracked per user. Teams MUST provide written justification for why
each hybrid feature cannot be implemented with zero-LLM design.

**Non-negotiable rules:**
- Maximum 2 hybrid features in Phase 2 (choose from: Adaptive Learning Path,
  LLM-Graded Assessments, Cross-Chapter Synthesis, AI Mentor Agent)
- Hybrid features MUST NOT be auto-triggered or required for core UX
- Cost per request MUST be tracked and reported in the cost analysis document
- Phase 1 deterministic APIs MUST remain fully functional when hybrid APIs are
  added — they MUST be isolated, not replaced

**Rationale:** Hybrid intelligence is powerful but expensive and operationally
complex. Keeping it selective and premium protects margins and prevents
cost overruns under load.

### III. Dual Frontend Architecture

The system MUST provide two independent frontend codebases sharing the same
backend: a ChatGPT App (Phase 1 + 2) built with the OpenAI Agents SDK, and
a Web App (Phase 3) built with Next.js/React. Frontends MUST have separate
codebases but MAY share the same backend APIs.

**Non-negotiable rules:**
- Phase 1: ChatGPT App frontend MUST be functional and pass UX testing
- Phase 3: Next.js Web App MUST be responsive and cover all 6 required features
- Backend MUST expose a single consolidated set of FastAPI APIs used by both frontends
- Cloudflare R2 MUST be used for course content, media assets, and quiz banks

**Rationale:** Dual frontends maximize reach (ChatGPT's 800M+ users + standalone
web) while sharing backend investment. Separation of codebases prevents
ChatGPT App constraints from limiting Web App UX.

### IV. Six Required Features (All Phases)

All three phases MUST implement these 6 core features. No phase submission is
complete without all 6:

1. **Content Delivery** — Serve course chapters verbatim; ChatGPT explains
2. **Navigation** — Return next/previous chapters; ChatGPT suggests optimal path
3. **Grounded Q&A** — Return relevant content sections; ChatGPT answers from content only
4. **Rule-Based Quizzes** — Grade with answer key (backend); ChatGPT presents and encourages
5. **Progress Tracking** — Persist completion and streaks; ChatGPT motivates
6. **Freemium Gate** — Backend checks access rights; ChatGPT explains premium gracefully

**Rationale:** These 6 features represent the minimum viable educational FTE.
They are independently testable and together deliver the core Digital Tutor value
proposition across all phases.

### V. Agent Skills as First-Class Educational Artifacts

All educational behaviors MUST be encoded in SKILL.md files. The four required
runtime skills are: `concept-explainer`, `quiz-master`, `socratic-tutor`, and
`progress-motivator`. Each SKILL.md file MUST contain: Metadata, Purpose,
Workflow, Response Templates, and Key Principles.

**Non-negotiable rules:**
- Skills MUST be trigger-keyword driven and consistently applied
- Skills are the primary mechanism for teaching the FTE HOW to tutor
- Skills MUST be versioned and stored alongside specs under `.specify/` or `specs/`
- Socratic tutor skill MUST guide through questions, never give direct answers

**Rationale:** Skills provide the "instant ramp-up time" that differentiates
the Digital FTE from a simple chatbot. They encode the pedagogical expertise
that would otherwise require weeks of human tutor training.

### VI. Phased Delivery and Architecture Escalation

Development MUST follow the three-phase escalation: Phase 1 (Zero-Backend-LLM
ChatGPT App) → Phase 2 (Hybrid Premium ChatGPT App) → Phase 3 (Full-Featured
Web App). Each phase MUST be independently deliverable and demonstrable.

**Non-negotiable rules:**
- Phase 1 MUST be complete and verified before Phase 2 work begins
- Phase 2 hybrid additions MUST NOT break Phase 1 deterministic APIs
- Phase 3 Web App MUST be built on the consolidated backend (all features)
- The Agent Factory 8-layer architecture MUST be the reference model:
  L3 (FastAPI) + L6 (Skills + MCP) in Phase 1; L4 + L5 (Hybrid SDK) added in Phase 2+

**Rationale:** Phased delivery reduces risk, enables early demos, and enforces
the architectural principle of starting with the simplest viable design.

## Technical Stack

**Approved technologies per phase:**

| Layer | Technology | Phase |
|-------|-----------|-------|
| Frontend (ChatGPT) | OpenAI Agents SDK | 1, 2 |
| Frontend (Web) | Next.js / React | 3 |
| Backend | FastAPI (Python) | 1, 2, 3 |
| Content Storage | Cloudflare R2 | 1, 2, 3 |
| Skills + MCP | SKILL.md Runtime | 1, 2, 3 |
| Orchestration | OpenAI Agents SDK | 2, 3 |
| Agentic Execution | Claude Agent SDK | 2, 3 |
| Event Backbone | Apache Kafka | 2, 3 |
| Infrastructure | Dapr + Workflows | 2, 3 |
| Sandbox | Agent Sandbox (gVisor) | 2, 3 |
| Multi-FTE | A2A Protocol | 2, 3 |

**Database**: Neon or Supabase (free tier in Phase 1; upgrade as needed)
**Compute**: Fly.io or Railway (~$5–20/mo baseline)
**LLM for hybrid features**: Claude Sonnet (claude-sonnet-4-6 or latest Sonnet)

**Course topic**: TODO(COURSE_TOPIC): Team MUST select ONE — A (AI Agent Development),
B (Cloud-Native Python), C (Generative AI Fundamentals), or D (Modern Python).

## Quality Gates & Disqualification

**Phase 1 disqualification triggers (immediate):**
- Any LLM API call found in backend code
- Any RAG summarization or prompt orchestration in backend
- Any agent loop running in backend
- Detection method: code review + API audit

**Scoring rubric reference:**
- Phase 1: 45 pts (Architecture 10, Features 10, ChatGPT App 10, Web Frontend 10, Cost 5)
- Phase 2: 20 pts (Hybrid Value 5, Cost Justification 5, Architecture Separation 5, Gating 5)
- Phase 3: 30 pts (Architecture 10, Features 5, Web Frontend 10, Cost Efficiency 5)
- Bonus: up to +13 pts across creativity, UX, and zero-LLM design awards

**All submissions MUST include:**
- GitHub repo with complete source code and README
- Architecture diagram (PNG/PDF)
- Spec document (Markdown)
- Cost analysis (1-page Markdown/PDF)
- Demo video (5 min MP4 covering both frontends)
- OpenAPI/Swagger API documentation
- ChatGPT App Manifest (YAML)

## Governance

This constitution governs all development decisions for the Course Companion FTE
project. It MUST be consulted before every plan and spec session.

**Amendment procedure:**
- MAJOR bump: removing or redefining a principle (requires team consensus + written rationale)
- MINOR bump: adding a new principle or materially expanding guidance
- PATCH bump: clarifications, wording fixes, non-semantic refinements

**Compliance:**
- All PRs MUST pass the Phase 1 disqualification check before merge
- Architecture diagrams MUST reflect the Zero-Backend-LLM boundary explicitly
- Cost analysis MUST be updated whenever new hybrid features are added
- The `/sp.plan` Constitution Check gate MUST verify Zero-Backend-LLM compliance
  for Phase 1 features and hybrid isolation for Phase 2 features

**Runtime guidance**: See `.specify/memory/constitution.md` (this file) as the
single source of truth for all architectural and process decisions.

**Version**: 1.0.0 | **Ratified**: 2026-03-23 | **Last Amended**: 2026-03-23
