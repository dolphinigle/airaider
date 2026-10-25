---
id: D-0242
title: Prestige restocks the Merchant and caps the level of the material tickets it sells
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Merchant restocked weekly and sold material tickets at the roster's median level (D-0163); D-0236 made a new Prestige tier post a new board. The designer, 2026-10-25: "prestige should also refresh merchant stock, and prestige should gate the max level of items sold by the merchant · level of material specifically · material ticket*".

## Decision

- **Gaining a Prestige tier restocks the Merchant**, as it posts a new board (D-0236).
- **The Merchant's material tickets are capped in level by the Prestige tier** (and still at most the roster's median level). Recruit tickets are unchanged.

Working (Claude): the cap is 2 levels per tier (Tier I: Lv 2, II: Lv 4 … V: Lv 10).

## Consequences

- design/base.md (Merchant) carries it.
