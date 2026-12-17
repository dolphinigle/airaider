---
id: D-0560
title: Every production building's tiles show a top-view picture, the goods rail shows icons with the name on hover, and attributes get image icons
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0205, E-0196, E-0197, E-0198]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The production-tile build (D-0549, D-0553) drew top-view tile pictures for the Farm and the Kitchen only, the two buildings of the approved mock (`docs/mocks/production-tiles/`). The other 13 tiled buildings fell back to the good's big icon on a flat colour. The goods icons (D-0551) are now good-looking transparent images, while the goods rail still writes each good's name beside its icon, and the unit attributes are still emoji glyphs. The designer, 2026-11-13, verbatim:

1. On the production tile grid ("Hands on the field"): "wait... the "hands on the field" part shows icons? i thought we agree in the mocks to show icon at top left and a cute image (liek the farm) in the tile?" then "pls check the mock"
2. "for the goods list ont he left, now that we have good looking icons you dont have to write the "wood". just make it hover only"
3. "you can use the same image generator to generate icons for the attributes too (str etc)"

## Decision

- **Every tiled building's tile shows a cute top-view picture of the good being made in that building's setting, with the good's icon as a chip at the top left, exactly like the Farm in the mock.** The pictures come from the D-0550 3x3 recipe (one gpt-image-2 low call per sheet of nine; E-0205). The flat icon-on-colour look stays only as the fallback for a missing picture.
- **The goods rail on the left shows each good's icon and its number, no written name; the name is in the hover tip** with what the tip already said. The text UI keeps the names (text-UI parity).
- **The five attributes (STR, DEX, CON, INT, CHA) get image icons** drawn with the E-0198 transparent-icon recipe, used wherever the GUI drew an attribute's emoji as an icon; the emoji stays as the fallback and in text-only places (tooltips, the text UI). The same sheet also drew four combat class icons (melee, ranged, black magic, white magic) for the coming combat redesign; they are on disk, unused.

Implementation details (Claude's): the 75 missing tile pictures are packed nine to a sheet across buildings (each panel names its own building's setting), not one sheet per building, to keep the call count minimal. Files: `v5/public/img/tiles/<building slug>-<good>.jpg` (325 px, as the Farm's), `v5/public/img/attrs/*.png`, `v5/public/img/classes/*.png`.

## Consequences

Looks only: no engine rule or number changes. `TILE_ART` in `v5/src/web/look.ts` lists every production building. Weak pictures are re-rolled one sheet at a time on the designer's pick.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
