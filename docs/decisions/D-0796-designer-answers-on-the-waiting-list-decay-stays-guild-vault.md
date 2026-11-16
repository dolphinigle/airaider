---
id: D-0796
title: Designer answers on the waiting list: decay stays, Guild Vaults an endgame chase, the week strip two rows
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

After the overnight balance pass (E-0350) eight points waited on the designer (docs/NOW.md, "WAITING ON THE DESIGNER", sixth /compact). The questions as put: (1) the decay's shape, a flat rate felt most early, or an allowance below which nothing decays; (2) honey and spirits perishable?; (3) Guild Vaults, keep the Prestige cost or gold only?; (4) the Laundry's tier-2 Boots item; (5) Materials, raise the odds or a first one soon after the Smithy?; (6) did "scale the recruit level by threat level" mean recruits arriving above Lv 1?; (7) the week strip, 12 cards is three rows at 1366 (10 is two), and a failed quest as one hurt merc or the whole squad?; (8) the quest "meaningful choice" design session.

## Decision

The designer, 2026-11-16, verbatim:

> (2) up to u. (1) meh. (3) up to u but its end game and like all end game stuff it should be a "chase" for endgame. (4) fine. just make sure the budgeting are all correct. (5) wait material forging in smithy? i thought we talked about this in design phase that they should be its own building with its own requests system? is that not build? answer this first. (6) no wrong the fix was to make market RARELY sell tickets, especially when unstaffed. (7) two. (8) later

What follows from each (the readings and the "up to u" calls are Claude's):

1. **Decay keeps its flat shape** ("meh"): no allowance rule is added. The rates stay the balancer's (D-0792).
2. **Honey and spirits are not perishable** (Claude): honey keeps and spirits are distilled to keep; the 17 flagged perishables stand.
3. **Guild Vaults is an endgame chase** (designer); **it keeps its Prestige cost and its rising price** (Claude): Prestige is what the endgame is chased with, so a Vault level competes with a rung. The balancer checks it reads as a chase: the first level out of reach before about week 120 for the normal player, the last not finished by week 240 without giving up rungs for it, and each level worth wanting at late stock sizes. If a level is not worth its price at the balanced decay rates, the price moves, never the 80% cap.
4. **The Laundry's Boots item stays** ("fine"). **The budgets are audited** ("just make sure the budgeting are all correct"): every need item and every goods-drawing toggle is checked against its tier's WP budget (D-0791) by a fresh read, and any item off its budget is fixed or reported.
5. **Materials: answered in chat, nothing changes yet.** The designer followed up, verbatim: "huh its dropped? i thought we had the system where we get materials, then put to forge, pick what type we want?" and "isnt that the entire reason why our relic slots now take a type????". That system is built and stands (D-0427: a Material is forged into a relic, Type first, at the forge the Smithy opens; slots are Type-gated for it). What was dropped on 2026-11-07 (D-0425) is the older crafting design, the Artisans' Hall with an element-sum bench and its own client requests (D-0403, D-0408, D-0409). As built the forge has no building of its own (D-0427: "forge place is whatever") and no request board of its own: relic requests are the Contracts Office's Relic buyer, from office tier 3. Whether it gets either is the designer's; so are the Material odds (`P.quest.unknownKinds.material` 2 against recruit 30 and captive 20, about 2 to 3 Materials per 100 weeks, only once the Smithy stands).
6. **Recruits still join at Lv 1** (D-0468 stands); the Market fix is D-0795.
7. **The week strip is two rows** (Claude's reading of "two"): `STRIP_CAP` 12 to 10. The second half of the question (a failed quest as one hurt merc or the whole squad) is read as unanswered and stays as built.
8. **The quest design session is later.**

## Consequences

- Built from this record: the strip cap (UI only), the budget audit (read-only, then fixes as a small rule change if any), D-0795 (its own record). The Guild Vaults check goes to the balancer's next bench.
- Points 1, 2, 4, 6 and 8 leave the waiting list; 5 stays on it with the designer's question answered; 7's second half stays as a small open point.
