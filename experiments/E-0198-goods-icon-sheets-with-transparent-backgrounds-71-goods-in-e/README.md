---
id: E-0198
title: Goods icon sheets with transparent backgrounds, 71 goods in eight 3x3 gpt-image-2 calls
date: 2026-11-13
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can the D-0550 3x3 recipe give every good a clean transparent-background icon for about a cent a sheet?
verdict: Yes. gpt-image-2 refuses `background: transparent`, but a flat magenta ground cut by flood fill gives 72 clean transparent icons for $0.060 in total.
decisions: [D-0551]
commit:
---

## Question

The designer (2026-11-13, verbatim): "the same icons should be used as the goods icon too. In particular, i think you want to create the ICONS with transparent backgrounds. THEN, you can manuallya dd the bakcgrounds when neeeded and not have when not needed." So every ledger good needs an icon with no background. This was a failure if the cut-outs had magenta fringes, holes or bits of neighbouring icons that show on dark or light grounds.

## Setup

- `gen.mjs <1..8> [--key]`: one gpt-image-2 call per sheet (quality low, 1024x1024, png). Each sheet holds nine goods in ledger order, and sheet 8 adds an `empty` plot. The prompt follows the D-0550 recipe, with "one flat solid pure magenta (#FF00FF) background" replacing the per-panel colour, and even spacing in place of gutters.
- `cut.py`: for each third of the sheet it
  - flood-fills from every near-pure magenta pixel through pixels near magenta, which clears the ground and holes enclosed by outlines,
  - gives the fringe soft alpha and pulls the magenta cast out of it,
  - drops alpha islands smaller than 3% of the largest (stray bits of a neighbouring icon),
  - trims, centres on a square and saves a 256 px RGBA PNG.
- `preview.py`: contact sheet on checkerboard, dark, cream and green grounds.
- Output: `raw/cells/<good>.png` (gitignored), copied into `v5/public/img/goods/` on branch `code/tiles`.

## Result

- Run 1 used `background: "transparent"`. The API returned 400 "Transparent background is not supported for this model." No tokens were charged (cost 0).
- Sheets 1-8 were keyed: 8 calls at $0.00745-0.00755 each, $0.060 in total (`cost.json`).
- All 72 icons read clearly on dark and light grounds (`samples/all-icons-on-dark.png`, and the raw keyed sheet `samples/sheet-1-keyed.png`).
- Two cut fixes were needed:
  - The first cut (border flood only) left magenta inside closed outlines (belt buckle, necklace, cage, steel tools). Seeding the fill from every near-pure magenta pixel fixed it.
  - One fragment of a neighbouring icon sat under the flowers. The island filter removed it.
- Pink goods (flowers, soap, the candy) kept their pink, because their colour is far from pure magenta.

## Verdict

The recipe works for transparent icons. Ask for a pure magenta ground and cut it with `cut.py`; do not ask the API for transparency. This is the recipe for later icon families (unit traits).
