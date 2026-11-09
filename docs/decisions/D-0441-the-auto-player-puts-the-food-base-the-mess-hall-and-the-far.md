---
id: D-0441
title: "The auto-player puts the food base (the Mess Hall and the Farm) first before Food counts, and keeps the only Food server home"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0105]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Stage S6's acceptance is that the auto-player gets through the first winter on seeds 1 to 6. D-0440 bounded the Food count's grace at week 9 (`P.food.countBy`), Mess Hall or not. After that, seed 4 lost a merc in week 11 and another in week 15 (E-0105 re-run). It had researched the Mess Hall in week 2, but in week 3 its gold went on two Dormitory rooms, two hires and a slot. Gold then sat at 2 to 17 until week 10, so the Mess Hall came in week 11 and the Farm in week 12. The auto-player had no habit tied to the week Food starts to count. While trying fixes, three more ways to lose a merc showed up, each on a seed whose opening shifted:
- a Prestige dip disabled the Farm's research, which blocked its build for a week (seed 6);
- the base's only Cook took an Infirmary bed for three weeks (seed 6, week 24);
- the only Cook went on two quests in a row with Food in stock (seed 2, weeks 8 and 9).

## Decision

These are player habits (`HABITS` in policy.ts), not game rules. The engine is unchanged.

1. **The food base comes first.** This starts `HABITS.foodBaseAhead` (6) weeks before `P.food.countBy`. While the Mess Hall, or a maker of its first-tier item's goods (the Farm's vegetables), is missing, both research and build score `HABITS.foodBasePush` (60) more. The maker scores `HABITS.foodMakerFirst` (10) more again and ranks as a starved need (BT-002's `starvedNeed`), because its stock has to grow before the winter while the Mess Hall can serve from stock. Unfinished builds do not hold back their research.
2. **The player saves for it however far off it is.** No other buy, and no Dormitory room, spends the gold the missing pieces still cost to build (the Mess Hall plus the cheapest maker). A food-base goal that is short of Prestige keeps it.
3. **Its research is essential in a Prestige dip.** The missing food base's research entries are never disabled, and neither are the makers of the Food served.
4. **The Farm stocks before the Mess Hall stands.** `foodDraws` projects the first item's draw once the food base is due, so the winter stockpile targets and the Farm's hands work before the Mess Hall is built. `foodAct` buys at the Market only once the Mess Hall stands.
5. **The only Food server stays home once Food counts.** It never takes an Infirmary bed. A squad that takes every hand who could serve Food costs `HABITS.awayFoodCost` (0.5) win chance when squads are compared.

## Consequences

- E-0105 re-run 2 (seeds 1 to 6, 40 weeks, AI off): no merc is hungry in the first winter on any seed (longest streak 0), and none leaves over Food by week 40. The Farm stands by week 3 to 5 and the Mess Hall by week 2 to 5.
- `test/policy-winter.test.ts` now plays seeds 1 to 6 to week 12.
- Every number is a habit for the balance pass. `P.food.countBy` is unchanged.

## Options considered

- **The Market as part of the food base in a winter pinch** (research and build pushed while a halted food good is short of its stockpile): dropped. The six seeds passed without it, and it pulled hands and gold away from the Contracts Office's Broker (test/contracts.test.ts E-0068 failed).
- **The Mess Hall before the Farm** (the first try): seed 6's Farm then came in week 8 to 10 with no time to stock, and the first winter cost a merc.
- **A later `P.food.countBy`:** this is a balance number, not this stage's to change, and it would not fix a player who never saves for the food base.
