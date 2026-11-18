---
id: D-1017
title: "Prestige Job places: Scribe 1, Courtier 1, Gladiator 2, nine in all"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-0303]          # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The eight Prestige buildings had 12 Job places, from the ledger's building cards (D-0303, which set the Library's Scribe at 2, slot 2 at T3): Library Scribe 2 (slot 2 at T3), Colosseum Gladiator 3 (thralls only; slot 2 at T2, slot 3 at T3), Salon Courtier 2 (slot 2 at T3), and the Armory, Museum, Garden, Zoo and Guild Hall 1 each. The coordinator's balance pass on Prestige staffing (docs/design/balance-numbers.md) asked for fewer.

The designer, 2026-11-18, verbatim:

> ok fix: scribe put to 1, salon put to 1, colosseum put to 2. so 9 insetad.

## Decision

1. **Library: Scribe max 1** (no second place).
2. **Salon: Courtier max 1** (no second place).
3. **Colosseum: Gladiator max 2** (thralls only), slot 2 at T2.
4. The other five keep one place each: **9 Prestige Job places in all** (7 for mercs or thralls, 2 thralls-only Gladiators).

## Consequences

- `docs/production-chains.html` (the cards, the source) and the ported `v5/src/engine/data/ledger.json` change; the tree builds slot nodes from the cards, so the Library and Salon lose their slot node and the Colosseum keeps one copy at T2.
- `docs/design/base.md` and `docs/design/prestige.md` tables follow.
- Less Prestige per fully staffed base; the WP golden re-bases where the auto-player had bought a dropped place.
