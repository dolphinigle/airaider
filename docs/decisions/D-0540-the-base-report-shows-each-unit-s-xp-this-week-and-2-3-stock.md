---
id: D-0540
title: the Base report shows each unit's XP this week, and 2–3 stock comments from the most notable weeks
status: accepted
date: 2026-11-10
decided-by: claude
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer (2026-11-10, verbatim): "the end of week screen should also show exp gained by units, etc, preferably the dialogue should comment on some of those randomly." A follow-up (verbatim, the message cut off): "instead of the end of week dialogue being ranodm". Claude reads the two together: the comments respond to what happened to the unit, not a random pick.

## Decision

- **Engine.** The week report (`s.report`, built in `resolveWeek`) carries `xp: Record<unitId, ReportXp>` for every merc and thrall: `got`, the merc XP that `weeklyXp` actually added (step 7's before and after, so 0 when the bar was full or frozen); `before`, `after` and `need` (the next level's XP, null at the top) for the bar; `did` (quest, work, lesson, patient, loan, idle) with `at` (the building, the lesson's skill or the quest's title); and `about`, what the week was about, most notable first: the bar newly full and ready to level (`ready`), hurt on the quest (`hurt`), the bar held by Morale or frozen (`held`), hungry or thirsty (`hungry`), the quest's win or loss, then what it did. Skill XP stays out.
- **Comments** (`reportComments`, `reportComment` in `engine/quest/dialogue.ts`): the 2–3 mercs whose `about` ranks highest (ties: the bigger XP gain, then a hash of seed, week and unit) each get one stock line from a 5-line table keyed by that `about` (win and loss reuse the Reward screen's STOCK_WIN and STOCK_LOSS); a third only when its week is more than routine work. The line is picked by the same hash, so a reload shows the same; a line already said in this report passes to the table's next, so two units never say the same. Flavor only (D-0467): the facts are the numbers on the face. No AI call; the AI's report bubbles (D-0320) are unchanged.
- **GUI.** The Base report's 'XP this week' strip: a small PortraitCard per merc that gained XP or holds a full bar (a thrall only when it gained, any commented merc too), '+N', an XP Gauge (this week's gain in green), the levelNote marker (ready glowing, or held by Morale), the comment in a speech bubble under the face. One wrapping line, no table.
- **Text UI.** The report prints 'XP this week:' with one line per unit (`+N XP (xp/need; what it did) READY to level up | HELD: …`), then the comments in quotes.

## Consequences

No number moves (the report is not in the WP golden). design/ui-ai.md's Base report row names the strip. Tests: `v5/test/report-xp.test.ts`; `v5/test/gui/week.mjs` checks the strip's faces and 1–3 comments.
