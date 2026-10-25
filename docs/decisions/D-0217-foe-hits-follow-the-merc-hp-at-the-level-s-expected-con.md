---
id: D-0217
title: "Foe hits follow the merc HP at the level's expected CON"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0213]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0213 sized foe hits from the standard merc HP of the foe's level at CON 10, meaning hits-to-down to hold. The balance re-run (v4/test/balance/report.md, "HP scaling") showed it doesn't: generated mercs gain CON as they level (10.2 at Lv 1, 14.3 at Lv 10), each point is 10% HP, so hits-to-down climbs from 4.6 at Lv 1 to 6.5 at Lv 10 and late fights get easier (Medium bench wins 48–62% → 74–78% from Lv 5). Claude offered the choice; the designer, 2026-10-25: "up to you for the decison".

## Decision

Everything in D-0213 stands except the foe hit: **foe hit = 0.22 × the merc HP of the foe's level at that level's expected CON** (working: 10 + 0.45 × (level − 1), the measured average of generated mercs), so hits-to-down holds near 4.6 at every level. A merc above the average CON still takes more hits to down; one below takes fewer.

Why (Claude): D-0213 asked for both sides' numbers to climb, not for fights to soften with level; difficulty should come from quest level, stars and mods, and CON keeps its meaning relative to the average.

## Consequences

- design/enemies.md (Foe hit) carries it; the balance tools re-run after the change.
