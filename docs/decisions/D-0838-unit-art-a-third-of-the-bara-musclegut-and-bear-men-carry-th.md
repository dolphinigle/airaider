---
id: D-0838
title: unit art: a third of the bara, musclegut and bear men carry the large bulge, not half
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0837]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0354]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0837 set the men's bulge to none or large, with large on about half of each table's bara, musclegut and bear men plus 2 hunks. Before the four human tables were written, the designer cut the share.

## Decision

Everything in D-0837 stands except the share. The designer (2026-11-16, verbatim): "for bulge, lets change it to 1/3 instead of half." And for the races already drawn: "youl have to retroactively also fix the existing races by adding bulges. the ones that have bulges will have to get their images redone later."

- `bulge` per man's row: `none` or `large`. `large` goes on a third of the table's bara, musclegut and bear men (rounded) plus 2 hunks. Lean, mature and slender men never carry it. Counts are in E-0354 `quotas-v4.json` (northerner 10+2, westerner 8+2, easterner 5+2, southerner 8+2, elf 3+2, orc 9+2, catkin 8+2, wolfkin 10+2, dragonkin 9+2).
- The phrase, after the lower garment, splash only (the sprite prompt strips it): "whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape".
- A `large` man's lower garment shows it: fitted trousers, breeches, a loincloth, a breechclout or a fundoshi, with nothing hanging over the front.

## Consequences

- E-0354's five non-human men tables were cut to the new counts. The large rows were kept in order: skimpy and revealing outfits first, then skin-tight, then body-hugging, then armored. The orc smith stays large. Four rows lost their bulge, and their clothing went back to E-0208's words (orc unorthodox-magic, catkin weapon-and-shield, catkin intimidation, dragonkin elemental-magic), so their current images still match.
- 48 non-human splashes now carry a large bulge their E-0213 image lacks. The wolfkin greatsword vanguard (two-handed heavy) is large and keeps his image: the designer, "in particular do not change the wolfkin greatsword male guy". They are listed in E-0354 `redraw-bulge.json` and are redrawn later on the Batch API with the human races: the splash and its sprite sheet, since the sheet is drawn from the splash (the designer: "the sprite should change too if splash changed because sprite is made based ont eh spaslh"). The bulge words stay out of the sheet prompt.
- E-0354 `brief.md`, `table-check.mjs` and E-0206 `pose-writer-rules.md` carry the third.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
