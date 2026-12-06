---
id: E-0466
title: Mage Tower and tomes art: mana, runestones, tomes icons, three production tiles, the Mage Tower's four tiers, at medium
date: 2026-12-06
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can three medium 2x2 sheets on the existing recipes (E-0415 icons, E-0379 tiles, the building-sheet pipeline) draw the art the goods shuffle left missing - mana, runestones and tomes icons and tiles, and the Mage Tower growing over four tiers?
verdict: Yes. Three medium sheets ($0.0454) gave all ten pictures; every cut is clean, the icons are cleanly transparent, look.ts resolves every new key, and Haiku passed all ten (two notes: the new Mage Tower floor has round studs where the E-0210 essence tiles have gold diamonds; T3 reads flat as a tower).
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The goods shuffle (commit 2733ff292, D-1103 points 1125-1138) renamed the Laboratory the Mage Tower (opens at T1 with mana; T2 runestones = stone + mana) and added tomes (T4, Scriptorium: books + magic scrolls + holy water). Missing: goods icons for mana, runestones and tomes; production tiles magetower-mana, magetower-runestones, scriptorium-tomes (look.ts had no key for them); and the Mage Tower's own building art (its four tiers were the old Laboratory's lightning-coil pictures renamed). The designer, verbatim: "you can use our subscription to generate images for the goods / new buildings", then "dont use codex sub just use chatpg api key". So: the OpenAI Images API directly, quality medium (D-1203), direct calls (a small set, not Batch), no re-rolls on my own; any re-roll is proposed.

A sheet fails if it does not cut cleanly into four cells, an icon is not cleanly transparent, or a Haiku read finds the picture is not the named thing, has text, or does not match its family's existing files (ground for tiles, style for icons and buildings).

## Setup

- **Price, before running:** 3 calls x about $0.0154 (E-0463: gpt-image-2.5-sunburst medium 1024x1024 sheets cost $0.0153-0.0155 direct) = **about $0.046**. No $ cap set by the designer.
- **`gen.mjs <icons|tiles|building>`**: one direct `/v1/images/generations` call a sheet, `gpt-image-2.5-sunburst`, medium, 1024x1024, PNG. Prompts verbatim in `prompts/`; raw sheets in `raw/`; usage and cost in `cost.json`.
  - `icons`: E-0415's icon prompt, `background: "transparent"`, the transparent line moved last (D-1103 point 281). Mana (a glowing cyan-blue teardrop), runestones (three grey stones with blue-glowing runes), tomes (a thick purple spellbook with gold corners and a blue magic circle, apart from books' brown leather book); cell 4 a second take of mana (a stone bowl of mana).
  - `tiles`: E-0379 / E-0415's top-view tile prompt; the Mage Tower panels on the Laboratory's E-0210 ground ("brass-studded stone floor", as magetower-magic-scrolls and the essences), tomes on the Workshop's "warm wooden plank floor" (as scriptorium-books, E-0415). Cell 4 a second take of mana (a basin over a floor crack).
  - `building`: `v5/scripts/gen-building-sheets.mjs` promptOf verbatim, with `building-subjects.json`'s Laboratory entry replaced by a Mage Tower entry (the pipeline's `--dry` failed "lacks: Mage Tower" since the rename). Tiers follow names.ts: T1 the build text (a stone ring over a ley-line well), T2 Rune Hall (chalk circles, humming stones), T3 Spire (scrolls stacked high, a spiral stair), T4 Storm Spire (lightning coil, every essence). The pipeline script was not run itself (it writes 240 px panels to `saves/`); as in E-0379 and E-0415 the sheet is cut at 512 px, the size of every building panel.
- **`cut.py`**: E-0415's cutter, unchanged in method: E-0379's gutter finder for the building and tiles (512 px tiers plus the 1024 sheet as `magetower.jpg`; 325 px tiles), E-0384 `cut-alpha.py` on a 2x2 grid for icons (256 px). Second takes go to `samples/` only.
- **Checks**: code (cuts, alpha border, every look.ts key resolves), then one Haiku read per finished image (Claude never looks at the images itself).

## Result

- **Calls:** 3 of 3 status 200, no refusals, no re-rolls. Icons $0.01475 (transparent), tiles $0.01514, building $0.01551: **$0.0454** (`cost.json`), against the $0.046 priced.
- **Cuts** (`cut.py`, `measure.json`, overlays `samples/*-cuts.jpg`): 12 cells, 1 flagged and cleared by measure: magetower-t1's bottom edge is the panel's own dark brown dirt (RGB about 50,38,29, grey 38-45 over rows 470-501), not the neutral grey gutter (grey 12-22, rows 502+), the same false flag as E-0379's Forge. Boxes 489-501 px.
- **Icons:** all four 256x256 RGBA, border alpha 0, coverage 0.47 (mana), 0.54 (runestones), 0.65 (tomes), 0.45 (mana take 2). Semi-transparent dark pixels 690-1082 an icon, the same outline fringe as books, holy water and magic scrolls (621-734): no drop shadow. Previews: `samples/*-on-grey.png`, `samples/icons-48px-strip.png` (48 px beside books, magic scrolls, holy water, frost essence).
- **Wiring:** `v5/src/web/look.ts` `TILE_ART['Mage Tower']` gains mana and runestones, `TILE_ART.Scriptorium` tomes. E-0415's `check.mts`: 114 goods, 130 tiles, 48 buildings; mana, runestones and tomes all resolve. 3 still missing, all from the goods shuffle, not this run: Apothecary lotions, Atelier rugs, Atelier jewelry have no `TILE_ART` key (their pictures exist where they were made: `alchemylab-lotions`, `tailor-rugs`, `smithy-jewelry`, so each is a `TILE_FROM` line). tsc exits 0.
- **`v5/scripts/building-subjects.json`**: the Laboratory entry is now the Mage Tower's (the pipeline's `--dry` lists 48 of 48 again).
- **Haiku reads** (one read per family, each described before being told the intent):
  - Icons: mana (blue teardrop, white star, sparkles), runestones (three grey stones, blue glyphs that read as runes, not letters), tomes (purple spellbook, gold corners, teal-gem clasp, blue star circle): PASS each; all readable at 48 px; tomes tells from books by colour more than shape. Spare mana bowl: PASS, its swirl unoutlined.
  - Tiles: mana (stone well of swirling blue, ladle, crate of blue bottles), runestones (slab on a trestle with chisel and hammer, stones with glowing runes), tomes (lectern with open spellbook, candle, holy-water vial, tome stack on planks): PASS each, no text, nothing cut off, the two Mage Tower tiles easy to tell apart and from magic scrolls and frost essence. Ground: the same grey stone with round brass studs as `magetower-magic-scrolls` (E-0379); the E-0210 essence and empty tiles show gold diamond motifs instead, so the floor matches one of the two existing Mage Tower floors. Spare mana basin: not for use (blue cracks in the floor, column cut at the top, same layout as the pick).
  - Building: T1 standing stones round a glowing well inside plank walls, chalk-and-candle bench, crate of stones; T2 stone walls, chalk circle, four glowing runestone plinths, carving bench; T3 thick stone walls, spiral stair top right, scroll shelves, glowing-ink desk, essence jars; T4 dark stone with gold inlay, floating crystal over the blazing well, brass coils arcing lightning, coloured vials. PASS each; same footprint, door and centred well throughout; reads as a mage building in the set's style. Notes: T3 reads flat as a tower (the stair is the only height cue); T4's lectern is a desk with an open book.
- **Files:** `v5/public/img/goods/{mana,runestones,tomes}.png`; `v5/public/img/tiles/{magetower-mana,magetower-runestones,scriptorium-tomes}.jpg`; `v5/public/img/buildings/magetower.jpg` (the sheet) and `magetower-t1..t4.jpg` (replacing the Laboratory's). Spares: `samples/icons/mana_2.png`, `samples/magetower-mana_2.jpg`. The old `laboratory.jpg` sheet is left in place, unused.

## Verdict

The existing recipes carry to medium with no change but quality: three direct sheets, under five cents, gave every picture the goods shuffle left missing, each passing its code and Haiku checks. Proposed re-rolls, the designer's pick only: the two Mage Tower tiles if the round-stud floor should match the E-0210 diamond-stud essence tiles (name the drawn floor, "grey stone tiles with gold diamond studs", or redraw the essences to match), and the building sheet if T3 should read more as a tower.
