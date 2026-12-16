---
id: E-0541
title: T4 goods art: seven goods icons and ten production tiles at medium, direct API
date: 2026-12-16
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do E-0466's icon and tile prompts draw the T4 goods' art (D-1103 point 1620) in five medium sheets?
verdict: Yes. Five medium sheets ($0.075) gave all 7 icons and 11 tiles; every cell cut clean and a Haiku look passed all 18.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The T4 goods need icons (bones, acid, growth serum, mandrake, silk, hardwood, fine armaments) and production tiles, one a recipe where a good has two. A sheet fails if it does not cut into four cells, an icon is not transparent, or a Haiku read finds the wrong thing. The designer: "for the new goods you can use (non batch) openai api to generate their images using the same way as befofe".

## Setup

`gen.mjs <icons-1|icons-2|tiles-1|tiles-2|tiles-3>`: one direct call a sheet, gpt-image-2.5-sunburst, medium, 1024x1024; E-0466's prompts with each building's ground from E-0415's table and farm animals allowed as in E-0441. `cut.py`: E-0466's cutter. Prompts in `prompts/`, usage in `cost.json`, cuts in `measure.json`.

## Result

5 of 5 calls fine, $0.0747, no re-rolls; 20 cells, 0 flagged. Haiku: 18 of 18 pass; hardwood is easy to tell from wood and planks, fine armaments from armaments. Spares (a silk spool, a second mandrake plot) in `samples/`. `pasture-bones.jpg` and `alchemylab-acid.jpg` (the good's own tile, shown before a recipe is picked) are copies of the first recipe's. Poison's icon and three tiles are deleted. E-0415's `check.mts`: 120 goods, 136 tiles, 0 missing.

## Verdict

The recipe carries to new goods unchanged: about $0.015 a sheet of four.
