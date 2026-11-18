---
id: D-1015
title: Meat only from the Pasture, hides only from the Hunter's Lodge, two Entertainer slots in the Common Room, and three new Entertainment toggles (hides, charms, gems)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18          # the day it got its current status
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0893]      # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-0300, D-0868, D-1009]  # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Meat and hides each came from two buildings: the Pasture (fed vegetables or grain) and the Hunter's Lodge (gathered; D-0868, with the Lodge's meat slowed only by meat's tier-3 value, D-0893). The Common Room had four Entertainer slots, "heavy with workers" and light on goods (D-0300, 2026-11-01).

The designer, 2026-11-18, verbatim:

> (1) remove meats from hunter lodge. (2) remove hide from farm. (3) make entertainer building only have two worker slots instead of four and propose some new goods it consume to compensate.

Then: "in paritcular for the goods change, make sure to update the relevant artifact".

On the goods to make up for the lost Entertainers (Claude proposed several), the designer, verbatim: "for T3 entertainment add Charms." and "ok lets put hides and gems in entertainment."

"farm" is read as the Pasture: the Farm never made hides, and the Pasture was the other hides source.

## Decision

1. **Meat comes only from the Pasture** (fed vegetables or grain). The Hunter's Lodge no longer has a meat tile.
2. **Hides come only from the Hunter's Lodge.** The Pasture no longer has a hides tile. The hides minimum skill (3) stays and now keys on the good alone.
3. **The Common Room has two Entertainer slots**, not four.
4. **Three new Entertainment toggles in the Common Room**, to make up for the two lost Entertainers. The goods and tiers are the designer's; the names are Claude's:
   - **T2 Drums** (in game "Drum Circle"), consumes hides (the Hunter's Lodge);
   - **T3 Fortune Telling**, consumes charms (the Shrine, tier 3, D-1009);
   - **T4 Gem Lights**, consumes gems (the Mine).

   No other proposed good is added; woodenware stays in the Tavern.

## Consequences

- D-0893 (the Lodge's meat made slow by its tier alone) has no subject left and is superseded.
- The Entertainment need has three items at tier 2 and tier 3 and four at tier 4.
- Charms now also serve Entertainment, so D-1009's "charms go to the Museum, spirit essence and the blessings only" gains Fortune Telling.
- `docs/production-chains.html` (the goods ledger and its artifact) and `v5/src/engine/data/ledger.json` (via `npm run port-data`) carry the change; `docs/design/base.md` and the examples in `docs/design/research-screen.md` and `docs/research-mock.html` follow it.
- A good's cheapest source (D-0800) is now the only source for meat and hides, so their values come from the Pasture's feed and the Lodge's gathering.
