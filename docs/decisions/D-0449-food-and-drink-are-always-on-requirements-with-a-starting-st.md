---
id: D-0449
title: Food and Drink are always-on requirements with a starting stock, the forage grace is removed, and Herbs heal HP after quests
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # on acceptance: amends D-0426 items 1 and 2 (the forage grace of D-0439/D-0440 goes), D-0300/D-0307 (Food and Drink no longer need their building to be consumed), D-0305 (HP full between quests)
amends: [D-0426]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0426 made Food a requirement mercs leave over, with a calendar. It was built (D-0439 to D-0441) with a "forage grace": Food counts toward leaving only from the first week the Mess Hall feeds a merc, or week 9. Reviewing the needs, the designer wants the opening simpler and firmer: two basic requirements, Food and Water (the Drink need), present from the start, with a starting stock, and Medicine as a real consumable that heals HP after quests. The six needs are Food, Drink, Hygiene, Clothing, Medicine, Entertainment (D-0300); the other three stay Morale-only research.

## Decision

Status: ACCEPTED 2026-11-08 (see the acceptance quote below). Claude's readings are marked; every number is a placeholder for the balancer.

### Designer rulings, verbatim (in order)

> for the base needs, i think you want both FOOD and WATER. starting game starts with a stock of them. MEDICINE also used to heal back HP after quests (if it runs out you dont heal). whats the other three needs?

> what? didnt we agree to add food needs and calendar to smooth out starting game?

> ok so to be clear: (1) food needs cannot be fully turned off, same with drink needs (drink is new). startginst cok for food and water. they dont give morale until the respective buildings are built. herbs yea. the forage grace is removed.

**Acceptance (2026-11-08), verbatim, after Claude listed the five readings below (always-on Food and Drink with the same leave ladder, a starting stock, no Morale before the buildings, no forage grace, Herbs healing HP with no heal when out) and asked to confirm or correct them:** "yup."

**Later the same day (2026-11-08), verbatim, on the build:** "ignore OLD SAVES." Reading: D-0449 needs no save migration and no support for loading older saves; the prototype is not yet in players' hands.

### The design (Claude's reading, confirmed by the acceptance)

1. **Food and Drink are always-on requirements** from week 1: every merc needs a weekly ration of each, and the requirement cannot be turned off (no access checkbox or toggle can switch the last Food or Drink item off for a merc). Drink gets the same leave ladder as Food (Hungry/Thirsty thought, End week warning, leaves on the third short week in a row; a fed week resets). Other needs stay a score and never make a merc leave.
2. **A starting stock of Food and Water** (sizes are the balancer's; enough for the opening weeks before a Farm and a well are running). The rations come out of the stock with no building needed.
3. **They give no Morale until their buildings are built** (Mess Hall for Food, Tavern for Drink): before that the ration only prevents hunger and thirst; the Morale from the variety of items counts as D-0300 says once the core building stands and is staffed. D-0307's negative Morale at zero Food stays as it is.
4. **The forage grace is removed:** Food counts from game week 1 (no `fedSince`, no `countBy`), the "Food counts from week N" lines go in both UIs. The calendar and the winter halt stay (D-0426 item 2).
5. **Medicine heals HP with Herbs.** Herbs are the Medicine need's tier-1 good already (docs/design/base.md; gathered by the Hunter's Lodge). Reading: after a quest, wounded HP is healed by spending Herbs; **if there are none, HP does not heal and carries into the next week** (reversing D-0305's "HP is full between quests" and the full heal in loop.md step 2); the starting stock includes Herbs (reading: the designer's "stock of them" was Food and Water; Herbs a small stock too, balancer). Injuries stay the Infirmary's Doctor job. How many Herbs per HP, which units heal first, and what higher-tier Medicine goods (bandages, salve) add are the balancer's.
6. **Balancer (designer, 2026-11-08):** players must really want gold: there is always something they want to spend gold on, e.g. another upgrade (see BT-005, BT-006, BT-008).

## Consequences

- Accepted: amends D-0426 items 1 and 2 (no forage grace), D-0300/D-0307 (Food and Drink consumed without their building; no Morale until built), D-0305 and loop.md (HP heals from Herbs, not free). Design pages to update in the same commit: loop.md (week order step 2, rule 14), base.md (Morale: the six needs, the starting stock), mercs.md (leave over Food and Drink), balance.md.
- Build after the current balance pass: engine (starting stock, ration without a building, Drink ladder, remove forage grace, Herb healing and carried HP, shown HP/forecast), both UIs (start stock, warnings, injured-and-unhealed state), auto-player (stock and Herb upkeep), tests (no save migration: the designer said "ignore OLD SAVES", 2026-11-08, so old saves need not load); then re-bench the opening and first winter.
- Risks: carried HP makes quests riskier week to week and changes odds and the fight start HP (events already carry `startHpShare`); a hard starting stock may make the opening tighter or looser than the shipped one (E-0105 winter survival must be re-checked).

## Options considered

- Keep the forage grace (shipped): rejected by the designer.
- Drink as a Morale need only (shipped): replaced; the designer wants Water as a requirement like Food.

## Not decided (open holes)

- Whether Drink leaves exactly like Food (reading above) or more gently; the starting stock sizes; Herbs per HP; whether HP heals partially when Herbs run short; whether higher Medicine goods heal faster.
