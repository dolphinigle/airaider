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

> thats too lax though? like in rimworld for example strawberry needs skill req, etc

> soudns good. for the actual level you may let balancer adjust it

D-0549 pools the workers' Base WP and fills tiles in grid order. A skill gate means a given worker's WP can only go to the tiles they qualify for, so the plan must assign workers to tiles.

## Decision

The designer asked for the feature and left the numbers to the balancer. The rule shape is Fable's (2026-11-13, `decided-by: claude`, built on the designer's go for the feature; the designer may overrule).

1. **Gate (amended by the designer: flavor first, RimWorld-strict).** Gates are per good, set by lore the way RimWorld gates crops (strawberries need plant skill 5, healroot 8, devilstrand 10) and crafts. Only the plainest staples and every building's starting good stay ungated. Levels are on the 1-20 skill scale (a 1★ skill caps at 5, 2★ at 9, 3★ at 13), so the finest goods want a better recruit. `P.base.tile.minSkill` maps good -> level, and an unlisted good has no gate. The coordinator drafted the list (`decided-by: claude`); the levels are placeholders the balancer tunes:

| Building | Ungated | Gated (level) |
|---|---|---|
| Farm | vegetables, grain | flax 3, flowers 4, fruit 6 |
| Pasture | milk, meat, hides, fertilizer | wool 3, honey 6, beasts 8 |
| Hunter's Lodge | herbs, meat | hides 3, fish 4 |
| Work Yard | wood, water, sand | none |
| Mine | coal, stone | iron ore 4, gems 8 |
| Workshop | woodenware, planks, clay | rope 3, salt 3, pottery 4, practice weapons 5, parchment 6, games 6 |
| Tailor | linen, basic clothes | leather 3, bandages 3, boots 4, belts and clasps 5, cloak 6, fine clothes 10, fine boots 10 |
| Smithy | iron | cages 4, iron tools 5, steel 7, glassware 8, steel tools 9, jewelry 11 |
| Alchemy Lab | oil | soap 3, dye 4, salve 4, ink 5, spirits 5, liqueur 7, potion 8, medicines 9 |
| Kitchen | gruel, juice, meal | bread 3, tea 3, cheese 4, beer 4, wine 7, sweets 8, feast 10 |
| Laboratory | lightning essence | strong fertilizer 7 |
| Icehouse, Shrine, Ritual Site, Pyre | their essence | none |

A good made in two buildings (meat, hides) is gated per building: `minSkill` is keyed `building:good` where they differ, otherwise by good.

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
9. **Params (placeholder, the balancer's).** `P.base.tile.minSkill`, the table in rule 1.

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
