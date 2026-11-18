---
id: D-1021
title: A thrall has an equipped relic slot, like a merc's; the equipped relic's bonuses have no cap
status: superseded
date: 2026-11-18
decided-by: designer
supersedes: []
amends: [D-0427, D-0428, D-0431, D-0457]
superseded-by: D-1022
evidence: []
sources: []
---

## Context

During the Effectiveness design (balance.md section 3 step 3), the designer asked which relic slots exist. The engine has four kinds (`P.slots.askTypes`): building, merc room, thrall cell and merc equipped. A thrall had only its cell slot (D-0428).

## Decision

The designer, verbatim: "so we have three relic slots right? merc room relic, merc equip relic, and building relic, correct?" then, told of the four (the cell included): "ok add thrall equip too."

Every thrall gets one equipped relic slot. It works the same as a merc's (Claude's reading, KISS):
- It asks the same Types: Equipment, Tool, Baubles or Literature, one dealt per thrall.
- It gives the same effects: a Skill quality raises that skill's working level, and an Attribute quality that attribute (`P.slots` per-star and caps).
- It opens with the merc's, on the Prestige ladder's first relic prize (D-0799).
- It goes back to the stock when the thrall leaves or dies.

The cell slot stays as it is (Terror).

**No cap on the equipped relic.** The designer, verbatim: "remove the cap on merc equip relic, that makes no sense?" The Skill quality's +0.4 working level a star and the Attribute quality's +0.5 a star apply in full; `P.slots.skillCapTenths` and `attrCapTenths` go. A relic's star, at most 5, bounds them.

## Consequences

- forge.md rule 10, mercs.md (slots) and base.md's slot lines now list five slot kinds: building, merc room, merc equipped, thrall cell, thrall equipped.
- Engine and both UIs: `askTypes` gains a thrall equip kind, or reuses `equip` for a thrall; the thrall card shows the slot locked until the prize. This is a small builder change, outside the balance pass.
- The Armory's reading (average Craftsmanship of the mercs' equipped relics, prestige.md) is unchanged; thrall equipped relics do not count toward it.
- forge.md and mercs.md drop the "cap +2" on both bonuses; the engine drops the two caps (a builder change with the slot).
- None of the equipped slots counts toward a building's Effectiveness target. Only the building slot does.
