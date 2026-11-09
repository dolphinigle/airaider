---
id: D-0472
title: X1 build readings for D-0464 and D-0466: one ticket shape with leans, the floor, the computed ticket star, the display-only unit star, Material Type leans priced by strength
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0127, E-0129] # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0464 and D-0466 (accepted by the designer on 2026-11-08: "ok its good. go and implement") rework tickets into one system and make a unit's star a readout of its skills. Stage X1 builds points 1 to 7 in the engine and the CLI. The decisions leave numbers and several details to Claude and the balancer. These are the engine's readings (implementation choices; every number is a placeholder in `P.tickets`, `P.forge`, `P.finds`, `P.start`). Skill Star-up (D-0468, D-0308) is not part of this stage.

## Decision

1. **Quality sets the budget.** The star each source already rolls (the Inn's and Market's rows, a drop's half stars, a premium's rows, a rung's star) is the ticket's quality. A unit ticket deals its leans from `P.tickets.unitBudget` by the quality's whole star (a quality of 1 is a plain ticket with no leans, D-0466 item 7). A Material's quality is its inherent star and picks a `P.tickets.materialBudget` row. Counts, strength weights, lean-star ranges and group shares are the E-0127 mock's (the designer played it).
2. **Unit leans.** Skill leans (62%; a battle skill 35% of those, at most two), Trait leans for race, gender or a body trait (never the Looks axis, whose words follow gender). No name twice.
3. **The reveal.** Strengths roll first (`rollLeans`; a Guaranteed lean draws nothing). An applied skill lean takes a starred slot (one is added where the leans outnumber the slots) and rolls on the one curve truncated at max(its star, the skill's minimum). The battle count is at least the applied battle leans. Lean skills sit outside the AI's deal, so its picks never move them. An applied race, gender or body lean sets that trait. The unit keeps its leans with their rolls (`Merc.leans`) for the reveal and the card.
4. **The curve.** `P.tickets.curveQ` 0.4 over 1½★ to 5★ for every skill slot; a Material's found qualities use the same curve from 1★, capped by the level (a lean above the cap lands on the cap).
5. **The ticket star and value.** The unit ticket's star is the E-0127 formula: the best starred lean's 1 + (★ − 1) × chance, plus ½★ for each further Guaranteed or Probably lean, rounded down to a half, 1★ to 5★. Value: R(base★, L) + R(1★, L) × Σ chance × worth, a starred lean's worth R(★)/R(1★) − 1, an unstarred one 0.5; base★ is 1 for a unit and the inherent star for a Material; a captive ticket × `P.captives.sell.mult`. A Guaranteed 3★ lean costs what a 3★ ticket cost.
6. **A unit's price from its skills.** Thralls, captives and Captive buyers' floors read `unitWorth` = 1 + 0.11 × Σ (R(★)/R(1★) − 1) over the starred skills. 0.11 puts a free-rolled unit's mean (1.69 R(1★)) at the old plain unit's (1.71, the ladder from 1★; E-0129).
7. **Materials.** Found-quality leans roll at the reveal (an applied one is a floor); then the inherent star climbs the ladder (D-0466 item 8). Type and Skill leans are not rolled: they stay on the Material with their strength for the forge. A Type costs `P.forge.offType` × (1 − its Type lean's chance); a named Skill lean is cheaper by `P.forge.leanDiscount` × its chance; an unaimed forge follows a Skill lean (picked by chance) `P.forge.leanFollow` of the time; the first draft's Type is the strongest Type lean. A Prestige prize relic deals its Material's leans the same way and has no ladder.
8. **Promised stars.** A unit ticket sold or paid as a star (a Prestige prize "a 3★ recruit", a premium Market ticket that D-0329 says is never the plain 1★) carries `promiseLean`: a Guaranteed starred skill lean at that star on a random skill (the designer's first wording in D-0464: "the higher rarity tickets just guarantees that the unit have at least one skill with at lest that star").
9. **Flavor.** The template line names only the Guaranteed leans, so the reveal never contradicts it (D-0304). The quest card call gets each drop's Guaranteed leans in words; the recruit call's `known` and `fights` hold the applied lean skills; the material call's given qualities include the applied quality leans and it gets the Type and Skill lean names.
10. **Display thresholds.** `P.finds.revealStar` 3 → 4: the unit star is the best skill star now, about a star above the old unit star (a free unit holds a 3★+ skill a quarter of the time).
11. **The auto-player** (policy, D-0321 principle 9): it reads `unitStar` (the star a player reads) and `unitWorth` where it read `m.star`; a Prestige building whose Prestige holds up what is in use ranks above the ration makers (`prestigeHoldSlot` 98 → 101: on the new rolls seed 3's Library emptied, held fell to 1, the water yield went dark and three mercs left over Drink); a good only a free ration draws (linen before the Laundry) is not a Market "use" (the D-0458 rule had held only while the goal saved gold). The W1 test counts a bare Work Yard week only while wood is under 2 units (the yield's cost and a week's draw): with wood to spare two home hands go to the Library and the Farm.
12. **Saves.** No migration (D-0449, D-0465: old saves are ignored).

## Consequences

- `Merc.star` is gone; `unitStar(m)` is the readout. `Ticket.leans`, `Merc.leans`, `Material.leans` (replacing `affinities` and the Skill leanings). ARCHITECTURE.md (stage X1) and mercs.md, quests.md, forge.md, combat.md updated.
- The GUI shows leans as text chips only (Unknowns, Material chips); the E-0127 icons and badges are the GUI stage's.
- Bench seeds 1 to 4 × 40 weeks: 94% of quests won (151/160) against 93% (149/160) before (E-0129).
