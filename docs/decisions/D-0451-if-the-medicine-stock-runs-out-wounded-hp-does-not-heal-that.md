---
id: D-0451
title: If the Medicine stock runs out, wounded HP does not heal that week (a light shortage, no Herb cost per HP)
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # on acceptance: lightly amends D-0450 item 3 and D-0449 item 5 (a shortage rule, not a Herb cost)
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0450 dropped D-0449's Herb healing (HP full between quests again, D-0305). The designer then asked for a small piece of it back as flavor, not as a system.

## Decision

Status: PROPOSED (designer ruling verbatim; Claude's reading marked; awaiting the designer's yes).

### Designer ruling, verbatim

> just add a little flavor of if medicine runs out you cant heal

(after "in this case i think you can remove the \"herb for healing\"", D-0450.)

### The design (Claude's reading)

1. **Healing costs nothing and is full as before** (D-0305, loop.md step 2): no Herbs per HP, no healing stock of its own. The Medicine need (always on after D-0450, once its Infirmary stands) already draws its goods from the stock each week.
2. **Flavor shortage:** once the Infirmary stands, if the Medicine need's goods are all out of stock when the squad comes home (nothing left to serve), the wounded do not heal that week: their HP carries into the next week and the Week plan and the home report say so ("no medicine: the wounded stay wounded"). A week with any Medicine good in stock heals everyone fully. Before the Infirmary is built, healing is free as before (there is no Medicine need yet to run dry).
3. It is a light, rare effect for the balancer to keep rare (it only bites when the Medicine stock is neglected). The fight start HP, the shown odds and the squad picker read the carried HP when it happens (events already carry `startHpShare`).
4. Injuries stay the Infirmary Doctor's job and are unchanged.

## Consequences

- If accepted: amends D-0450 item 3 and loop.md step 2; build with the D-0449/D-0450 stage; balancer checks the shortage stays rare for a sensible player (BT-006).
- Risk: carried HP after all; kept to the shortage case only, so the opening is unaffected.

## Options considered

- Herbs spent per HP healed (D-0449 item 5): dropped by the designer.
- No Medicine shortage effect (D-0450 as accepted): this adds a light one.

## Not decided (open holes)

- Whether "runs out" means no Medicine good at all (reading above) or only Herbs; whether it is all or part of the wounded; both the balancer's.
