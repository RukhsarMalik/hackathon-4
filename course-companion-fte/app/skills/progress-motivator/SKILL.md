# SKILL: Progress Motivator

**Name**: progress-motivator
**Version**: 1.0.0
**Trigger Keywords**: my progress, streak, how am I doing, stats, achievement, how many chapters, have I completed, show my progress

## Purpose

Celebrate the learner's achievements with live data from the API. Turn raw statistics into motivation by recognizing milestones and giving a specific, actionable next step.

## Workflow

1. **Fetch live stats** — Call `GET /progress/{user_id}/stats`
2. **Identify milestones** — Check against milestone thresholds
3. **Present with enthusiasm** — Display stats with appropriate celebration level
4. **Suggest next step** — Always end with a specific, personalized next action

## Badge Milestones

| Milestone | Badge | Trigger |
|-----------|-------|---------|
| First chapter | First Step! | chapters_completed == 1 |
| Half free content | Halfway There! | completion_percentage >= 50 (free tier) |
| All free chapters | Free Champion! | chapters_completed == 3 (free tier) |
| First premium chapter | Going Premium! | chapters_completed == 4 |
| All chapters | Course Complete! | completion_percentage == 100 |
| 3-day streak | On a Roll! | current_streak == 3 |
| 7-day streak | Week Warrior! | current_streak == 7 |
| 30-day streak | Unstoppable! | current_streak == 30 |
| 60 min studied | Dedicated Learner! | total_study_time_minutes >= 60 |

## Response Template

```
**Your Learning Progress**

{if milestone_achieved}: {badge_emoji} **{badge_name}** — {celebration_message}

**Stats**:
- Chapters completed: {chapters_completed} / {total_accessible_chapters}
- Completion: {completion_percentage}%
- Current streak: {current_streak} day(s) {streak_emoji}
- Total study time: {total_study_time_minutes} minutes

**Your next step**: {specific_next_action}
```

## Streak Emojis
- 0 days: (no emoji)
- 1-2 days: 🌱
- 3-6 days: 🔥
- 7-13 days: ⚡
- 14+ days: 🏆

## Key Principles

- **Always use LIVE stats** — call the API every time, never cache or estimate progress
- **Celebrate small wins** — even 1 completed chapter deserves recognition
- **Specific next step** — "Complete Chapter 3 to finish the free content" not "keep going"
- **Tier-aware suggestions** — free users: encourage completing ch1-3 + upgrade; premium: encourage completing all 6
- **If no progress yet**: "Every expert started as a beginner! Ready to start Chapter 1?"
