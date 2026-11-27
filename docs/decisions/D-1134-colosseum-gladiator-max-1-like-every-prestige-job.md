---
id: D-1134
title: "Colosseum: Gladiator max 1, like every Prestige Job"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-27
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-1017]          # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-1017 left the Prestige buildings with 9 Job places: one each, except the Colosseum's Gladiator at 2 (thralls only, slot 2 at T2).

The designer, 2026-11-28, verbatim:

> btw pls change Colosseum so it also mmax 1, standardize it

## Decision

1. **Colosseum: Gladiator max 1** (thralls only, Melee). There is no second place, and no slot node in the research tree.
2. Every Prestige building now has one Job place: **8 in all** (7 for mercs or thralls, 1 thralls-only Gladiator).

## Consequences

- `docs/production-chains.html` (the card, the source) and the ported `v5/src/engine/data/ledger.json` change. `docs/design/base.md` and `docs/design/prestige.md` follow, and so does `v5/test/base.test.ts` (B1 and the skipped P18 table).
- The WP golden (6 seeds, 60 weeks) matches unchanged, so the auto-player never bought the second Gladiator place in those runs. The Colosseum-related tests (gladiator, base, captives, boosts, policy-pens) pass, and tsc exits 0.
- A fully staffed base makes a little less Prestige. The balance paper is left to the rebalance.
