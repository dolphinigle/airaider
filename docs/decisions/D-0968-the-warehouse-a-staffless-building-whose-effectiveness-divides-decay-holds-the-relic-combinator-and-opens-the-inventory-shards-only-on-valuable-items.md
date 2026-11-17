---
id: D-0968
title: The Warehouse, a staffless building whose effectiveness divides decay, holds the decay research and the relic combinator, and opens the inventory; shards only on valuable items
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

After the currency brainstorm closed (D-0967), the designer corrected the shards rule and added a building. Decay (D-0790) is built: goods, perishable goods and gold lose a share each week (`P.base.decay`: 0.5%, 3%, 2%). The Market's tier-4 repeatable research, Guild Vaults, slows every rate by 10% a level for eight levels (`P.base.decaySlow`). The currency items have no home yet.

The designer, 2026-11-17, verbatim:

> correction: not all shouldh ave shard, only the more valuable ones do. for exmaple potion of injury dont. -- add a new WAREHOUSE building, no staffs. its effectiveness reduces decay rate (by 1/x where x is the effectivenss, 100% by defualt). each tier upgrade increase effectivenss by like 5%. increase decay rate slightly to compensate. move the repeatable upgrade for reducing decay to this buidling and reduce the gain from 10% to like 5%. at T3 or T4, this has a combinator upgrade that allows you to unpredictably combine two relics (by placing both in the relic slot and end the week). building the warehouse unlocks the inventory menu, otherwise inventory is unaccessible and unusable before that.

Then, a moment later:

> ok change all 5% to 10% in the above ithink, 5% is too low

And on when to build it:

> because of its far reaching effect, items/inventory should be basically the last layer of feature we add. can you check the todolist and tell me what other features are in it?

## Decision

1. **Shards only on the more valuable items.** A cheap item, such as the healing potion, never comes as shards. Which items count as valuable is set with the values (FT-010 step 2).
2. **The Warehouse is a new building with no Job and no staff.** It works from the week it is built.
3. **Its effectiveness divides every decay rate:** a rate × 1 / E, where E is 100% (1.0) by default. Without a Warehouse, or with a bare one, decay runs at the plain rates.
4. **Each tier step raises its effectiveness by 10%,** so E is 1.3 at tier 4 (the designer's follow-up: 10%, not 5%).
5. **The plain decay rates rise slightly to compensate.** Claude's first numbers, for the balancer to tune: ×1.15 on each rate (gold 2% → 2.3%, goods 0.5% → 0.575%, perishable 3% → 3.45%). A bare Warehouse holds them, and tier 2 brings them back to today's.
6. **Guild Vaults, the repeatable decay research, moves from the Market to the Warehouse.** Each level adds 10% to the Warehouse's effectiveness, inside the same 1 / E (the designer's follow-up: 10%). Claude's reading: it keeps its tier (4), its eight levels and its price curve.
7. **The combinator**, a Warehouse upgrade at tier 3 (the designer: T3 or T4; tier 3 is Claude's pick). The player places two loose relics on it and ends the week, and the two combine unpredictably into one new relic with a new name. Both relics are used up.
8. **Building the Warehouse unlocks the inventory menu.** Before it is built, the inventory cannot be opened or used.

**Claude's readings,** to confirm with the designer:
- **The combinator replaces the relic recombinator** (currency item 14, D-0967). Relics combine at the Warehouse, so no currency item is needed. *Confirmed by the designer the same day: "yes your reading on theme is correct", in answer to this item.*
- **"The inventory"** means the menu that holds the currency items. Goods, Relics, Materials and Unknowns keep their screens. An item received before the Warehouse stands is kept but cannot be seen or used.
- **The combinator's two places are their own,** apart from the Warehouse's ordinary relic slot (D-0427: one relic slot per building).

**Claude's details for the combine** (forge.md rule 15's pattern):
- It happens as the week resolves, at most once a week.
- Its dice come from their own stream, and its AI name is asked at the End week click (preload.md).
- The new relic takes:
  - the Type of one of the two, at random;
  - Craftsmanship rolled between the two relics' values;
  - 2 to 4 qualities and 0 to 2 traits drawn at random from the two relics' pool.
- It costs nothing but the two relics.

## Consequences

- [docs/design/base.md](../design/base.md) gains the Warehouse row and its decay rule. [docs/design/currency.md](../design/currency.md) gets the shards correction and the combinator in place of item 14.
- **The designer's follow-up, verbatim:** "no FT15 is together with FT9. FT16 is separate." So the battle tonics (FT-015) go with the quest difficulty rework (FT-009), and the timed base buffs (FT-016) stay with the events. Neither is part of the items' last layer.
- **Items and the inventory are the last layer of features added** (the designer: "because of its far reaching effect"). The currency items, the inventory menu and the Warehouse that opens it are built after the other v5 features on the to-do list.
- Open (Claude's details, unless the designer rules):
  - where the Warehouse's research sits and its build price (lean: a root node in the Prestige tab like the Forge, the tier-2 build price);
  - the combine's exact rolls.
