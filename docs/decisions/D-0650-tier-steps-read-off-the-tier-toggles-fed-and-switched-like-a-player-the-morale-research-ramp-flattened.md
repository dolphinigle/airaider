---
id: D-0650
title: The War Room reads its tier steps off the tier; the auto-player buys, feeds and switches toggles; the Morale research ramp flattened
status: accepted
date: 2026-11-15
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0230]
sources: []
---

## Context

D-0639 and D-0643 (designer): a tier step keeps only a small Effectiveness (+5%, was +15%) and the consumed-goods toggles carry the bulk (+25% each, was +8%); the Infirmary's Prestige cost comes to about 7 where a player meets it; D-0645: these are directions, the balancer has the final say. Three things read the tier step through Effectiveness or would break with it, and the auto-player did not use toggles at all (E-0230: on main it owned no output toggle by week 90 on three seeds).

## Decision

1. **The War Room's 2★ odds read its tier steps off the tier** (each step run, at its node's efficiency, `P.quest.warRoomStarPerTier`), not off its output ÷ `tierStepMod`; its other Effectiveness above 1 (gold levels, a relic: the output less the steps' own +5%) counts a step per `P.quest.warRoomEffPerStep` 0.15, so a gold level stays a third of a step as before.
2. **A tier step's line says what it gives:** its small Effectiveness, the Prestige building's ◆ and standing Base, the War Room's 2★ odds, and what it opens (both UIs read the engine's line).
3. **The auto-player uses toggles as a player would** (`policy.ts`): it buys an output toggle on a staffed building once the good is in stock or made at home (`HABITS.toggleWant` 45, was 22 at +8%), counts the switched-on toggles' draw as use so the good's makers keep making it, and switches a toggle off while its good does not cover `HABITS.urgentWeeks` of the base's other use plus the toggle's own draw (the toggles run before the needs are served; a water toggle starved the Drink ration on one seed), back on after.
4. **The Morale research ramp is flattened:** `P.prestige.research.moraleBase` 4 → 5, `moraleStep` 3 → 1 (5, 6, 7 … 10; was 4, 7, 10 … 19). The Infirmary, met second to fourth among the Morale buildings, costs ◆6 to 8 (was ◆7 to 13; the auto-player buys it second, weeks 7-17, its first injuries come in weeks 3-6). No cap and no special case (D-0643).

## Consequences

- An economy change: the golden re-based, a new game.
- `balance.md` ("Work output", "Prestige cost", quest star), `base.md`, `wp-model.md`, `quests.md`, `requests.md`, `research-screen.md`, `prestige.md` follow.
- A toggle's draw is set by the workers' work, not the work its tiles took: on a building whose tiles are short of inputs (the Kitchen, the Tailor in E-0230's games) a running toggle eats its good for less than its gain. Left as it is (a rule, for the designer).
