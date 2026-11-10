---
id: D-0541
title: the Morale gauge opens a RimWorld-style list of where Morale (Terror) comes from
status: accepted
date: 2026-11-11
decided-by: claude
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer, 2026-11-11 (verbatim): "for a merc need to see where the morale is coming from like in rimworld". RimWorld's mood tab lists every thought with its +/- number and the total. The merc card's Morale gauge showed the parts only as one squeezed tip line (`needs 6.2 · Optimist +1 · relic +0.5`), and a need that gave nothing was not listed at all, so the player could not see what was missing.

## Decision

A display of numbers the engine already computes; no rule or number changes (the WP golden is untouched).

- **Engine read `moraleSources(s, unit)`** (`v5/src/engine/week/views.ts`, beside `moraleParts`, whose numbers it reshapes): rows `{ kind: need | trait | relic | penalty, label, icon, value, tip }` after this week as planned, plus the total, the level, the next level's need and the shortfall. Every need of a merc (every dread of a thrall, for Terror) is a row: its score, the items it got in the tip (a good's icon and the item, "🥕 Raw vegetables") and any of its goods running out; a need at 0 says why: `<building> not built`, `<building> dark (Prestige short)`, `<building> has no worker` (a dread's building keeps the staffed gate), `<Good> out` (the goods the unit draws are gone after this week), or the goods are off. Then the traits that move Morale, the room (cell) relic, and the Food penalty ("No Food"). Rows sort by value, highest first, so the 0 rows (what is missing) sit between what gives and what takes.
- **GUI:** the level block's Morale (Terror) gauge is a button that opens the kit Popover titled "Morale" (or "Terror"): icon, name, value (+ green, − red, 0 muted with the reason under the name), a rule, the Total, and `Lv N needs X` in gold with the shortfall (`· 7 short`, or ✓). One component (`MoraleList` in `Merc.tsx`); the level block is the same on the merc card and the inspector card, so a pinned inspector opens it too. The old hover tip stays.
- **Text UI:** the merc card prints the same rows under its Morale line, one per line, in the same order, with the reasons and items in brackets, then `Total N · Lv N needs X (Y short)`.

## Consequences

- `docs/design/ui-ai.md` (Merc card row) and `docs/design/mercs.md` (the merc card) name the list.
- Tests: `test/views.test.ts` (the rows sum to the total, every need listed, sorted, a missing building's 0 row with its reason, the Food penalty row, a served need whose goods are out names the good); the GUI check `test/gui/starup.mjs` opens the list on the merc card and from the quest board's pinned inspector card.
