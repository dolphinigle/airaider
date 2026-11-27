---
id: D-1076
title: The manpower limit follows the Prestige held, read with everyone home
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer (earlier, verbatim): "if prestige fell under the threshold for manpower, then manpower should decrease accordingly. otherwise player can just "rush high" then return down. the prizes can stay though." Built then and parked, because the Prestige held swings with the staff on quests (seed 4: 32 → 14 in a week). Three options went to the designer: 1 the limit by the Prestige capacity with everyone home (Claude's pick), 2 the lowest held of the last weeks, 3 this week's held. The designer, verbatim (2026-11-28, D-1103 point 609): "manpower limit falls when prestige falls: should be yes."

## Decision

- A rung's manpower counts only while the Prestige held reaches it (`rungsHeld`); its prize stays paid and is never paid twice.
- The held read is option 1 (Claude's pick, the designer named none): the recount's `homeHeld`, the Prestige the assigned staff would hold with everyone home (`projectedPrestigeWp(s, [])`), never under this week's held. A Librarian away on a quest does not cut the limit; an unstaffed, dimmed or lost Prestige building does.
- Climbing back over a rung restores its manpower.

## Consequences

- `base/ladder.ts` `rungsHeld`, `base/manpower.ts` (the limit and the way back read it), `types/base.ts` `homeHeld`, `base/week.ts` `recountPrestige`; `test/manpower.test.ts` covers it.
- The WP golden moves where a company's held falls under a paid rung; it is regenerated with the goods rework's build.
