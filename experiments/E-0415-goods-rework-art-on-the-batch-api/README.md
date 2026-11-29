---
id: E-0415
title: Goods rework art on the Batch API - 34 goods icons, 35 production tiles, five buildings in 2x2 sheets
date: 2026-11-29
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one Batch API job of 2x2 gpt-image-2.5-sunburst low sheets fill every goods icon, production tile and building picture the goods rework left missing?
verdict: Yes. One batch of 23 sheets ($0.0858 at half price, 9 minutes) gave all 89 missing pictures; all 92 cells cut on their gutters, every icon is transparent, and every key the web layer looks up now resolves to a file. Placeholders, not scrutinized.
decisions: []
commit:
---

## Question

The designer (2026-11-29, verbatim): "pls use batch api to fill all the new goods related things. in particular: icons for the new goods, tiles for production building, production building images. rmb to use BATCH api, and also to use one call for multiple per usual."

These are placeholders, like E-0379's: one pass and no re-rolls. Checks are by code: a sheet fails only if it does not cut cleanly into four cells, or an icon is not cleanly transparent.

## Setup

- **The list** (`node gen.mjs list`, from the content): every good in `v5/src/engine/data/ledger.json` without `public/img/goods/<good>.png`; every good a Gatherer or Workshop makes (base plus yield upgrades) and its `empty`, without `public/img/tiles/<building>-<good>.jpg`; every building without `public/img/buildings/<slug>{,-t1..t4}.jpg`.
  - **Goods icons, 34:** smokeleaf, eggs, bricks, furniture, cushions, luxury furniture, rags, hats, rugs, winterwear, velvet, armaments, mail, machinery, lye, lotions, pipeweed, sweet resin, opium, soup, sugar, jerky, preserved food, grog, mead, mulled wine, incense, candles, holy water, books, figurines, instruments, art, fine art.
  - **Production tiles, 54 without an own file.** 34 are the same new goods. Mine salt was drawn new on the Mine's ground, making 35. 19 already show a picture drawn elsewhere: the Apothecary, Brewery, Scriptorium and Atelier borrowings (D-1070, D-1136 `TILE_FROM`, unchanged), plus two goods that moved. Hunter's Lodge beasts now borrows `pasture-beasts.jpg` and Alchemy Lab poison borrows `apothecary-poison.jpg`; those two were new `TILE_FROM` entries.
  - **Buildings, 5:** Brewery, Scriptorium, Atelier (until now they showed the Kitchen's, Library's and Workshop's pictures through `IMG_FROM`), Broker's Hall, Embassy.
- **`gen.mjs`**: one JSONL of 23 `/v1/images/generations` requests, uploaded and run as one Batch job (`batch_6b0bc6786e408190a347b30cca8c3a50`, `state.json`). Each request asks for `gpt-image-2.5-sunburst`, low, 1024x1024, PNG. The prompts are verbatim in `prompts/`.
  - 5 building sheets: E-0379's building prompt (`v5/scripts/gen-building-sheets.mjs` promptOf). New `v5/scripts/building-subjects.json` entries were written for the five buildings, with tier beats taken from each card's upgrades (Priming Sugar, Bottling, Lagering; Candlelight, Book Clasps, Jeweled Covers; Egg Tempera, Pigments, Lapis Blue; Pipe Smoke, Resin Hookahs, Fine Liqueur; Sealed Letters, Diplomatic Wine, Gifts of State).
  - 9 tile sheets: E-0379's top-view tile prompt, with each panel on its building's E-0205 ground. The Brewery stands on the Kitchen's flagstone; the Scriptorium and Atelier stand on the Workshop's planks, matching their borrowed `empty` tiles. Sheet 9 holds the den goods together (pipeweed, sweet resin, opium, plus a second opium take), drawn as finished goods on a table so that a safety refusal would cost only one sheet (E-0379).
  - 9 icon sheets: E-0379's icon prompt, **`background: "transparent"`** with "a fully transparent background" in the prompt. There is no magenta key (D-1103 point 283). Sheet 9's spare cells hold a second opium take and a salt take.
- **`cut.py`**: buildings and tiles go through E-0379 `cut.py`'s gutter finder (imported, not copied), at the same sizes: sheet plus tiers at 512 px, tiles at 325 px. Icons go through E-0384 `cut-alpha.py` on a 2x2 grid, which cuts on the sheet's alpha and outputs 256 px. The script writes `measure.json`. A second take (`#2`) goes to `samples/` only.
- **`check.mts`** (`cd v5 && npx tsx ../experiments/E-0415-*/check.mts`): runs `goodImg`, `tileImg` and `buildingImg` from look.ts over every good, every Gatherer/Workshop good plus `empty`, and every building's four tiers, and reports any path without a file.
- **Wiring** (`v5/src/web/look.ts`):
  - `TILE_ART` lists the new keys.
  - `TILE_FROM` gains the two moved goods.
  - The Brewery, Scriptorium and Atelier add their own new goods to their borrowed keys.
  - `IMG_FROM` is now empty, since the three workshops have their own building art.

## Result

- **Batch:** the job was queued and done in 9.1 minutes (E-0384's waited 4.5 hours). 23 of 23 requests returned an image. Nothing was refused, the den sheets included.
- **Cost:** $0.00359 to $0.00401 a sheet, **$0.0858** in total (sync price $0.1715). The numbers come from each response's `usage` (`cost.json`).
- **Cuts:** 92 cells, 0 bad. The check flagged 11, and the cut overlays (`samples/*-cuts.jpg`, three looked at) show each one on its gutter:
  - Embassy t1/t2, Broker's Hall t1 and Atelier t1 have a dark wall along the cut edge (grey 12 to 42).
  - Three Smithy tiles have the dark sooty floor along an edge (grey 52 to 60). E-0379's Forge raised the same false flag.
  - The Scriptorium sheet's panels were drawn uneven: the top row is 469 px tall and the bottom row about 532 px. Its four tiers are therefore stretched or squashed about 7% to square.
- **Icons:** all 36 cells are 256x256, every source sheet is RGBA, and every icon's border is at alpha 0. Coverage runs from 0.32 (incense) to 0.65 (fine art). The alpha gutters sat up to 56 px off centre (sheet 6's row cut, sheet 7's column cut at 36 px), and the alpha gutter finder followed them.
- **Resolve check:** 112 goods, 128 production tiles and 48 buildings, with **0 missing**. `npx tsc --noEmit -p .` exits 0.
- **Files:**
  - `v5/public/img/goods/`: 34 new PNGs.
  - `v5/public/img/tiles/`: 35 new JPGs.
  - `v5/public/img/buildings/`: `{brewery,scriptorium,atelier,brokershall,embassy}{,-t1..t4}.jpg`.
  - Unused second takes: `samples/apothecary-opium_2.jpg`, `samples/icons/opium_2.png`, `samples/icons/salt_2.png`.
- **Not drawn:** the Embassy's tiles paint faction favour (`<Faction> favour`). These are not ledger goods and have no picture, so a favour tile shows its plain ground colour. The prototype draws faction banners in code (point 414), so no picture was invented for them.
- **Left as is:** stale `TILE_ART` keys for goods a building no longer makes (Pasture beasts, Workshop salt and clay, Kitchen juice, beer and wine, and others). They point at existing files and do no harm.

## Verdict

The Batch API fits this job: 23 sheets of four pictures each for 9 cents, back in under ten minutes. Every goods-rework picture now exists and resolves through look.ts. As with E-0379, the uneven-panel case (the Scriptorium) is why gutters must be found, not assumed. Drawing the den goods as finished items on a table passed the safety filter.
