---
id: D-0451
title: Every need but Entertainment draws a ration with no building, and if the Medicine stock runs out wounded HP does not heal that week (a light shortage, no Herb cost per HP)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # on acceptance: amends D-0450 (its open hole: Hygiene, Clothing and Medicine DO draw a ration with no building) and lightly D-0450 item 3 / D-0449 item 5 (a shortage rule, not a Herb cost)
amends: [D-0450]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0450 dropped D-0449's Herb healing (HP full between quests again, D-0305). The designer then asked for a small piece of it back as flavor, not as a system.

## Decision

Status: ACCEPTED 2026-11-08 (see the acceptance below). Claude's readings are marked; numbers are the balancer's.

### Designer ruling, verbatim

> just add a little flavor of if medicine runs out you cant heal

(after "in this case i think you can remove the \"herb for healing\"", D-0450.)

> they should draw ration with no building too

(the answer to Claude's question whether Hygiene, Clothing and Medicine should also draw a ration with no building, D-0450 "Not decided".)

> the "if medicine runs out no healing" should be on always as added pressure.

**Acceptance (2026-11-08):** the line above answers Claude's question "why once the Infirmary is built?" and Claude's offer to change D-0451 to the version with a starting Herbs stock and no Infirmary condition ("Want me to change D-0451 to that version?"). Claude's reading: yes to that version.

### The design (Claude's reading)

0. **Every need except Entertainment draws a weekly ration from the stock with no building** (reading: Food, Drink, Hygiene, Clothing, Medicine, each ration from the need's tier-1 goods: vegetables, water, wood for the hot bath, linen, herbs). A need with none of its goods in stock simply draws nothing; only Food and Drink make a merc leave (D-0426, D-0449). No Morale from any need before its building stands (D-0449, D-0450). The starting stock is Food, Water and a few Herbs (D-0449, D-0451 item 2); the Work Yard's wood and the Hunter's Lodge's herbs are what make the other rations meaningful, which is the designer's reason for D-0450 (pressure, meaningful starting Jobs).

1. **Healing costs nothing and is full as before** (D-0305, loop.md step 2): no Herbs per HP, no healing stock of its own. The Medicine need (always on after D-0450 and D-0451, rations from week 1) already draws its goods from the stock each week.
2. **Shortage, always on (designer: "on always as added pressure"):** from week 1, with or without an Infirmary, if the Medicine need's goods are all out of stock when the squad comes home (nothing left to serve), the wounded do not heal that week: their HP carries into the next week and the Week plan and the home report say so ("no medicine: the wounded stay wounded"). A week with any Medicine good in stock heals everyone fully. So the starting stock includes a few Herbs (Claude's reading, the balancer sizes it so a sensible player has weeks of runway) and the Hunter's Lodge, which makes Herbs, is a real early pick.
3. It is a light, rare effect for the balancer to keep rare (it only bites when the Medicine stock is neglected). The fight start HP, the shown odds and the squad picker read the carried HP when it happens (events already carry `startHpShare`).
4. Injuries stay the Infirmary Doctor's job and are unchanged.

## Consequences

- If accepted: amends D-0450 item 3 and loop.md step 2; build with the D-0449/D-0450 stage; balancer checks the shortage stays rare for a sensible player (BT-006).
- Risk: carried HP after all, now from week 1; the opening re-bench must check the starting Herbs stock and that a sensible player is rarely left unhealed (BT-006).

## Options considered

- Herbs spent per HP healed (D-0449 item 5): dropped by the designer.
- No Medicine shortage effect (D-0450 as accepted): this adds a light one.

## Not decided (open holes)

- Whether "runs out" means no Medicine good at all (reading above) or only Herbs; whether it is all or part of the wounded; both the balancer's.
