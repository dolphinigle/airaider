---
id: D-0236
title: Squads of 4 on every quest from Prestige II; a new Prestige tier posts a new board; the Mine digs nothing
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Squads of 3 until Tier III, then 4 (D-0165 → D-0173, D-0163); the Mine dug a low material ticket every 2 weeks besides pulling tickets (D-0216). The designer, playing v4 (2026-10-25): "material tickets sitll came out of mines? i thought mine is only for cashing tickets? main material tickets should be from quests no? (and buying from merchant)" · "prestige 2 should raise it to 4. squad size i mean" · "squad should be all 4 on all kinds of quests starting from prestige 2" · "gaining prestige should reset noticeboard".

## Decision

Everything in D-0216 and D-0163 stands except:
- **From Prestige II every quest takes a squad of 4** (all lengths); before it, squads of 3.
- **Gaining a Prestige tier posts a new Notice Board** (the 3 fresh quests, at the new tier's stars and squad size); the reserved quest stays.
- **The Mine digs nothing:** it is where material tickets are pulled. Material tickets come from quests and the Merchant. The Mine has no levels.

## Consequences

- design/base.md (Mine, Prestige deeds) and design/quests.md carry it.
