---
id: D-0552
title: Some goods need a minimum skill; workers are assigned to tiles automatically by a greedy plan
status: accepted          # proposed | accepted | rejected | superseded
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

After Fable's tier-table spec (same day, verbatim):

> again actual number should be balancer job. for these balance is less important than flavor, so dont necessitate it if it makes no sense lore wise. "bonus for skill above requirement" makes no sense, skill alaready corellates directly with WP.

> anyways sounds good. go ahead

D-0549 pools the workers' Base WP and fills tiles in grid order. A skill gate means a given worker's WP can only go to the tiles they qualify for, so the plan must assign workers to tiles.

## Decision

The designer asked for the feature and left the numbers to the balancer. The rule shape is Fable's (2026-11-13, `decided-by: claude`, built on the designer's go for the feature; the designer may overrule).

1. **Gate (amended by the designer: flavor first).** Gates are per good, set only where a minimum skill makes sense in the lore (a fine craft, a rare find, a delicate brew), never mechanically by tier. `P.base.tile.minSkill` is a map good -> level, and a good not listed has no gate. The coordinator drafted the list below (`decided-by: claude`), and the balancer sets the levels (all placeholder 3):
   - **Pasture:** beasts (taming wild beasts).
   - **Mine:** gems.
   - **Tailor:** fine clothes, fine boots.
   - **Smithy:** steel, steel tools, jewelry, glassware.
   - **Alchemy Lab:** potion, medicines.
   - **Kitchen:** feast, sweets.

   No starting good is on the list, so Fable's starting-good exemption is dropped. Farm, Hunter's Lodge, Work Yard, Workshop and the essence buildings have no gates. Everyday food like meal is ungated.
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
9. **Params (placeholder, the balancer's).** `P.base.tile.minSkill: { beasts: 3, gems: 3, 'fine clothes': 3, 'fine boots': 3, steel: 3, 'steel tools': 3, jewelry: 3, glassware: 3, potion: 3, medicines: 3, feast: 3, sweets: 3 }`.

Left out on purpose:
- a tier table (replaced by the designer's flavor-first rule)
- pinning
- a bonus for skill above the gate (designer: "makes no sense, skill alaready corellates directly with WP")
- gates on Prestige, Morale or need buildings
- an auto-player habit to hire or train for gates

## Consequences

- Economy change. The builder must:
  - first prove the refactor: with an empty `minSkill` map the WP golden matches D-0549 exactly (only face order may differ);
  - then set the map, regenerate the golden after reading the first differing week, and bench seeds 1-8 against the `code/tiles` baseline.
- Watch:
    - the first week each tier 3 and tier 4 good is made
  - the share of WP left unused by gates
  - rung pacing at week 120 and gold-wall depth
  - a top goal stuck on a gated good nobody can work
