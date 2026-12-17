---
id: D-0317
title: v5 base grid is show-only; each building gets one four-tier image sheet, made once and reused
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0036]            # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0309 item 4: the base grid is in v5, designed after the foes. D-0291 put buildings on a grid for show: "seeing the base grow is the fun", with no adjacency. Claude asked whether the grid only shows or also limits. The designer, 2026-11-01: "only for show. core idea is IMAGES. try with gpt 2 mini again. same as before. we want a rimworld-esque \"building\" images." E-0036 tested the images. On packing two buildings in one call: "nah just one building per call. this is once per game anyways i think, or maybe we just reuse the same set of images for v5, so once and done." Then: "actually try asking them to create FOUR versions, corresponding to the tiers (so the core upgrade) for each." On the result: "ok good enough."

## Decision

- **The grid is only for show** (designer): there are always enough tiles, and where a building sits never changes play.
- **Images are the core of the grid** (designer): each building is drawn RimWorld-like, from straight above, roofless, full bleed.
- **One call per building draws its four tiers** (designer): `gpt-image-2`, `low`, 1024x1024, a 2x2 grid (tier 1 top left to tier 4 bottom right), about $0.008 a building and $0.31 for all 39. The prompt is `experiments/E-0036-*/tiers.mjs` with a per-building beat file. The tile shows the panel for the building's current core tier.
- **Made once and reused for v5** (designer): the building images are a fixed set, not generated per game.
- Claude's details (KISS; D-0308's rule that details are Claude's):
  - one building per tile; placed anywhere and moved for free; the grid starts small and grows as buildings are added;
  - a tile shows the building's tier image, its name, and the faces of the mercs and captives working there; clicking a worker reassigns them;
  - Dormitory rooms and captive cells live inside their building, not on the grid;
  - an AI building theme (D-0309) is text only in v5 and never redraws the image;
  - tier 5 (postgame) has no image in v5;
  - text UI: the grid is a list of buildings with their tier and workers.
- Working (Claude): a cutter splits each sheet into four tiles along the gutters, like `split.py`.

## Consequences

- D-0309 item 4 is done, which closes the gap check; next the designer picks UI mock or Balance first.
- The 39 beat files (four tier lines each) are written from the ledger's building cards and material guide at build time.

### Later (2026-11-09, designer, verbatim)

> what about the grid-based base building? so like in loop hero, when you decide to build something you have to pick a location

> yes its show only

Claude's reading: D-0317 stands (show only, no adjacency). The Build flow asks for a spot on the grid, tiles move by dragging, and workers drag onto buildings; none of it changes any number.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
