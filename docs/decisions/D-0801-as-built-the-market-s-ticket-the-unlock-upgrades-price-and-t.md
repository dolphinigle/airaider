---
id: D-0801
title: As built: the Market's ticket, the unlock upgrades' price and the forge notice (readings of D-0795 to D-0799)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0795, D-0797, D-0798 and D-0799 were built on `code/market-rare-tickets` (merged to main 2026-11-16, 5cf6e891e; full suite 858 of 858, golden re-based). The builder made the choices below where the records were silent; the coordinator accepts them. Every number is the balancer's.

## Decision

1. **The Market's rare ticket takes the place of the last of the week's seven wares**, so the stall stays at seven. "A Trader worked the stall" means the Market had output that week.
2. **Both unlock upgrades cost the tier-1 upgrade price**: 1 Prestige held, 1 wood, 15 gold ("Relic forge" on the Smithy, "Patient beds" on the Infirmary). The Infirmary's second bed waits on Patient beds.
3. **An unlock is open while its upgrade is bought and running**: a dimmed upgrade (Prestige short) closes the forge or the beds, as with every other upgrade.
4. **The Doctor's place still opens at Infirmary tier 2** (D-0760). A tier-1 Infirmary serves Medicine with nobody in it and offers the Patient beds upgrade.
5. **The equipped slot opens at the ladder's first relic prize**, rung 4 (101 Prestige held); the merc card writes "Opens with the Prestige prize at ◆101".
6. **The Smithy's Material** is dealt like a plain Market ware (the stall's star row, the roster's median level) from its own random stream, and its ticket reads "from the Smithy".
7. **The forge notice is a new `notice` event** shown in the web UI's reward popup with a "To the forge" button and as a printed block in the text UI. The key-event system was not used: it shows a week late.
8. **Auto-player habits** (the balancer's): the Relic forge upgrade scores 60 plus `forgeWant`; Patient beds scores `HABITS.bedsWant` 85; it no longer staffs the Trader for tickets.

## Consequences

- In two auto-played games (before R6's habits) Patient beds came in weeks 8 and 43, the equipped slot in week 10, the Relic forge in weeks 20 and 76; the auto-player bought no Market ticket in either (tickets stood on the stall in 14 of 100 and 3 of 72 Market weeks): for the balancer's bench.
- Not seen in a browser: the Stock and Unknowns "To the forge" rows and the forge reveal's slot guide after a real forge.
