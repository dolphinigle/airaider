---
id: D-0611
title: At most two held mercs speak at the end of the week; one card-line and one greeting example dealt a recruit call
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []
superseded-by:
evidence: [E-0215]
sources: []
---

## Context

Two rough edges of the last dialogue build. D-0607 makes every merc whose level-up Morale holds speak first at the end of the week; early weeks hold four to six such mercs, a wall of red bubbles. And the recruit prompt showed three card-line examples: the model copied the first ("Checking on me?" opened 5 of 16 card lines in E-0215).

## Decision

- **Held mercs:** at most `P.ai.heldSpeakers` (2) held mercs speak, the two closest to their next level's Morale need (ties by hash). The rest are named on the report's one compact red line, `WeekReport.heldMore` (unit ids): "🔒 N more held by Morale: names" on the GUI report, "! N more held by Morale: names" in the text report. A merc on that line does not also speak of another note that week.
- **Recruit examples:** each recruit call is dealt ONE card-line example and ONE greeting example, hashed from the request's own dealt atoms (no rng), from tables of eight lines across personalities far apart (`CARD_SAMPLES`, `GREET_SAMPLES` in `ai/prompts/recruit.ts`; a captive's greeting from its own four, `CAPTIVE_SAMPLES`). The designer's "Hey cutie, checking up on me?" and the tsundere greeting stay in the tables. Each example carries its personality, so the model reads it as one voice among many.

## Consequences

- The report never shows more than two red bubbles; the line under them keeps every held merc visible.
- Recruit prompts are a little shorter (one example in place of three, one greeting in place of two). docs/design/ui-ai.md "Report speakers" updated.
