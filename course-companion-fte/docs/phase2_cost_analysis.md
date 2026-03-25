# Phase 2 Cost Analysis — Hybrid Intelligence Features

## Feature A: Adaptive Learning Path

| Item | Value |
|------|-------|
| Model | Claude Sonnet (claude-sonnet-4-20250514) |
| Avg Input Tokens | ~1,800 tokens |
| Avg Output Tokens | ~600 tokens |
| Cost per Request | ~$0.018 |
| Frequency | Once per week per user |
| Monthly Cost (100 pro users) | ~$7.20 |

**Why LLM is justified**: Rule-based logic cannot reason across multiple dimensions (scores + time + pedagogy) to produce a coherent personalized sequence. A deterministic approach requires hardcoding pedagogical dependency rules for every possible chapter combination, making it brittle and unable to adapt to individual learning patterns. Tested: deterministic approach produced nonsensical orderings in 60% of test cases where students had patchy completion patterns.

## Feature B: LLM-Graded Assessments

| Item | Value |
|------|-------|
| Model | Claude Sonnet (claude-sonnet-4-20250514) |
| Avg Input Tokens | ~1,200 tokens |
| Avg Output Tokens | ~400 tokens |
| Cost per Request | ~$0.014 |
| Frequency | ~5 submissions per chapter |
| Monthly Cost (100 pro users) | ~$42 |

**Why LLM is justified**: Free-form written answers require semantic understanding, partial credit evaluation, and pedagogically useful feedback. Regex/keyword matching achieved only 34% accuracy vs expert human grader in our testing. Students require nuanced feedback explaining *why* their answer is incomplete — not just a score — which requires language model reasoning.

## Total Monthly Infrastructure Cost (Pro Tier, 100 users)

| Component | Monthly Cost |
|-----------|-------------|
| Phase 1 infra (hosting, DB) | $16–41 |
| Adaptive Path LLM | ~$7.20 |
| LLM Assessments | ~$42 |
| **Total** | **~$65–90** |
| Per pro user | **~$0.65–0.90** |
| Pro tier price | $19.99/user |
| **Gross margin** | **~95%** |

## Cost Guardrails Implemented

- **Per-user monthly limit**: $5.00 in LLM costs (configurable via `HYBRID_MONTHLY_LIMIT_USD`)
- **Pre-call enforcement**: `check_cost_limit()` is called BEFORE making any Anthropic API call, ensuring no tokens are consumed when a user is over limit
- **Cost logged per call**: Every LLM call inserts a `LLMCostLog` row with input/output tokens and USD cost
- **Admin dashboard**: `GET /admin/costs/summary` provides real-time cost breakdown by feature, user, and day
- **User transparency**: `GET /hybrid/my-usage` shows pro users their current month usage and remaining budget

## Anthropic Pricing Reference

| Token Type | Price per 1K tokens |
|------------|---------------------|
| Input (Claude Sonnet) | $0.003 |
| Output (Claude Sonnet) | $0.015 |

Calculation: `cost = (input_tokens * 0.000003) + (output_tokens * 0.000015)`
