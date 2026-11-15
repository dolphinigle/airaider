---
id: D-0789
title: "The overnight balance pass: consumption budgeted by how hard a good is to make; the Work Yard's boots become Rope"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-11-16, ending a long playtest, verbatim: "ok im going to bed. pls do balancer properly. for example, the "wash day" is way too OP, seems like some budgeting is wonky? overall though pretty playable, just some balancing hiccups here and there. the weakest part i think is in quests now, i dont get the "meaningful choice" i was hoping to get there, but we need to design this together so for now just to the balancing. some goods are also kinda wonky balancing wise, e.g., requiring boots for work yard update is too hard, probably swap to Rope and move boots to Lumber Camp instead (replace iron axes). but yea budgeting, e.g., wash day might be ok if the water consumption is increased, it cant be the same consumption as say boots consumption since boots is way harder to create." Then: "game good though othewrise".

In the data (`v5/src/engine/data/ledger.json`): the Laundry's Clothing items "Boots" (boots) and "Washing" (water, shown as Wash Day) are both tier 2, so they draw the same and give the same, though water is a gathered tier-1 good and boots a made good at the end of a chain. The Work Yard's toggles are Work Boots (tier 2, boots), Iron Tools shown as Iron Axes (tier 3, iron tools) and Hobnailed Boots (tier 4, fine boots); its tier-3 step is named Lumber Camp.

## Decision

1. **A proper balance pass runs overnight** (the balancer's; every number stays the balancer's to move, D-0645).
2. **Budgeting principle (designer):** what an item draws is set by how hard its good is to make, not by the item's tier alone. An item fed by an easy good (Wash Day: water) draws more of it than one fed by a hard good (Sturdy Boots: boots) for the same effect. The pass audits every need item, dread item and toggle against this and fixes the class, not only Wash Day.
3. **Work Yard (designer):** its tier-2 toggle draws Rope, not boots; boots move to its tier-3 toggle (the Lumber Camp step) and replace iron axes there. Its tier-4 toggle is unchanged.
4. **Quests are not redesigned in this pass** (designer: "we need to design this together"): the pass balances quests as they are. The designer's note on them, the missing "meaningful choice", waits for a design session with the designer.

## Consequences

- The fitting of item 2 (the formula, which items move) is the balancer's proposal and Claude's ruling, recorded with the experiment.
- One bench at the end over everything waiting: the E-0290 list and the unbenched changes since (D-0711, D-0712, D-0730, D-0750, D-0770, D-0771, D-0780, D-0788).
- A new game is needed after it.
