---
id: D-0552
title: Some goods need a minimum skill; workers are assigned to tiles automatically by a greedy plan
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, verbatim (2026-11-13, while the D-0549 tiles builder ran):

> add minimum skill requirement for some goods. assigning worker to fields should be automatic and should be smart (using greedy algorithm for example).

> the actual skill requirement number should be balancer job

D-0549 pools the workers' Base WP and fills tiles in grid order. A skill gate means a given worker's WP can only go to the tiles they qualify for, so the plan must assign workers to tiles.

## Decision

The designer asked for the feature and left the numbers to the balancer. The rule shape is Fable's (2026-11-13, `decided-by: claude`, built on the designer's go for the feature; the designer may overrule).

1. **Gate.** `gate(building, good) = 1` if the good is one of the building's starting goods (`base.goods`), else `P.base.tile.minSkill[tier - 1]`. The starting-good exemption is needed because 10 of the 15 buildings start on a tier 2 or tier 4 good (all five essence buildings are tier-4 only).
2. **Skill checked.** The worker Job's skill, `skillLevel(m, job.skill)` (trained level after caps, plus relic) `>= gate`. Attributes do not count (they are already in WP).
3. **Below the gate.** A worker's WP goes only to tiles they qualify for. Leftover WP is unused: no penalty, no spill. Job XP is unchanged, so apprentices grow into gates.
4. **Assignment.** One pure greedy in `planTiles`. Tiles stay in grid order as priority, WP splits freely across tiles and workers. Workers are sorted by skill level ascending, then slot. For each tile in grid order: skip it (empty, locked, winter, at target, inputs short) as D-0549 does; skip it with `why: 'skill'` if no present worker reaches the gate; otherwise the qualified workers with WP left fill it, lowest-qualified first, up to `min(1, room to target, room by inputs)`. Gates nest, so lowest-qualified-first is exact: maximal total work in priority order. Tile faces come from this assignment.
5. **No manual pinning.** The player's levers are the paint order and who holds the Job.
6. **States.** A gate nobody present meets gives `skip` with `why: 'skill'`. Qualified workers who are all spent give `idle`. `TileRow` gains `gate`.
7. **Auto mode** (`autoPaint`) only offers a good for a tile if a qualified worker has WP left. The auto-player gets no new habit.
8. **UI.**
   - A gated tile and its picker entry show a skill chip, "Cooking 3".
   - A picker entry nobody meets stays paintable and reads "Needs Cooking 3 · best here 2".
   - A tile nobody qualifies for gets a coloured caption "Needs Cooking 3", never greyed.
   - Locked-out work shows on the idle strip as "0.6 unused".
   - Yield Research nodes add the line "Needs Cooking 3".
   - Text UI: `3 bread [Cooking 3] skip: needs Cooking 3 (best here 2)` and `unused 0.6 (Bram: below Cooking 3)`.
9. **Params (placeholder, the balancer's).** `P.base.tile.minSkill: [1, 1, 3, 5]` by good tier 1-4 (1 = no gate).

Left out on purpose:
- per-good overrides
- pinning
- a bonus for skill above the gate
- gates on Prestige, Morale or need buildings
- an auto-player habit to hire or train for gates

## Consequences

- Economy change. The builder must:
  - first prove the refactor: with `minSkill` `[1,1,1,1]` the WP golden matches D-0549 exactly (only face order may differ);
  - then set `[1,1,3,5]`, regenerate the golden after reading the first differing week, and bench seeds 1-8 against the `code/tiles` baseline.
- Watch:
  - the Mess Hall week (meal is a tier 3 Kitchen good)
  - the first week each tier 3 and tier 4 good is made
  - the share of WP left unused by gates
  - rung pacing at week 120 and gold-wall depth
  - a top goal stuck on a gated good nobody can work
