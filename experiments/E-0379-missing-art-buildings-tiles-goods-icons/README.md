---
id: E-0379
title: Missing v5 art, 2x2 sheets - eight buildings, nine production tiles, eight goods icons
date: 2026-11-20
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can 2x2 gpt-image-2.5-sunburst low sheets fill every missing building, production-tile and goods-icon picture in one call per sheet?
verdict: Yes. 13 sheets ($0.1009) gave every missing picture; every sheet cut cleanly into its four cells and every icon is transparent. Placeholders, not scrutinized (designer).
decisions: []
commit:
---

## Question

The designer (2026-11-20, verbatim): "you can use our gpt account to generate images for the rooms and tiles if missing now, rmb to make it generate 4 at a time in a square." and "same for generating iamges for goods if the images isnt there yet". Later: these are v5 placeholders, "just so it looks somewhat nice, so no need to scrutinize them". So one call per sheet, no re-rolls; a sheet fails only if it does not cut cleanly into four cells (or an icon is not transparent).

## Setup

- `gen.mjs`: one direct call per sheet, `gpt-image-2.5-sunburst` (D-0570), low, 1024x1024, PNG. Prompts in `prompts/`.
  - `building <slug>`: `v5/scripts/gen-building-sheets.mjs`'s prompt verbatim (D-0317), subjects from `v5/scripts/building-subjects.json` (new entries written for the Thrall Mess, Discipline Yard, Captive Market, Arsenal, Contracts Office, Forge and Warehouse; Prison and Captive Yard entries carry the old Captive Quarters / Captives' Yard text, since they reuse those pictures). The pipeline script itself was not run because it writes to `v5/saves/`.
  - `tiles <1..3>`: the E-0205 / E-0210 top-view tile prompt, 2x2 instead of 3x3, each panel on its building's ground (the Apothecary on the Alchemy Lab's purple-grey flagstone, as its other tiles). Three spare panels hold second takes (fragrance, charms, magic scrolls) and a poison take.
  - `icons <1..2>`: the E-0198 / E-0212 keyed icon prompt (pure magenta ground), 2x2 instead of 3x3.
- `cut.py`: finds each cell's gutter (a run of dark, flat lines, mean grey < 60 and std < 7) instead of assuming 512 px, cuts 2 px inside it, and writes buildings at 512 px (the sheet too), tiles at 325 px; icons go through E-0212's `cut.py` on quarters. It then checks that no cut edge is still a gutter line and that each icon's border is fully transparent (`measure.json`). Overlays of the cut boxes: `samples/*-cuts.jpg`.
- Prison and Captive Yard were not generated: `captivequarters*.jpg` copied to `prison*.jpg`, `captivesyard*.jpg` to `captiveyard*.jpg`.

## Result

- 13 sheets made, all status 200, $0.00734 to $0.00802 each, **$0.1009** in total (`cost.json`). Tile sheet 1 was refused twice by the safety system (`illicit`, no charge): first a keg of black powder beside a poison table, then bombs on a workbench. The third prompt drew the bombs as finished game items in a straw crate and passed. The poison tile comes from sheet 3's take.
- Cuts: all 52 cells cut cleanly. Three cells were flagged by the check and looked at: the Forge's tier 1 and 2 bottom edge is the panel's own dark slate margin (grey 40), not the black gutter (grey 0 to 20); the Captive Market's horizontal gutter sits 16 px above centre, so its tier 3 and 4 cells are 513 px tall, stretched about 3% to square.
- Icons: all eight are 256x256 with alpha 0 on the whole border; coverage 0.36 to 0.59; no magenta fringe (`samples/icons-on-grounds.png`, on dark, cream and checker). Poison's 5 pink-violet pixels are its bottle glass.
- Files: `v5/public/img/buildings/{apothecary,thrallmess,disciplineyard,captivemarket,arsenal,contractsoffice,forge,warehouse,prison,captiveyard}{,-t1..t4}.jpg`; `v5/public/img/tiles/{workshop-bombs,tailor-gloves,alchemylab-fragrance,apothecary-poison,kitchen-roast,shrine-charms,laboratory-magic-scrolls,hunterslodge-mushrooms,workyard-clay}.jpg`; `v5/public/img/goods/{mushrooms,bombs,gloves,fragrance,poison,roast,charms,magic-scrolls}.png`. `TILE_ART` in `v5/src/web/look.ts` lists the nine new keys; every listed key resolves to a file. Unused second takes: `samples/*_2.jpg`.

## Verdict

The 2x2 square works for all three families at about $0.008 a sheet. Gutters can sit off centre, so find them before cutting. A bomb-making scene trips the safety filter; draw bombs as finished items.
