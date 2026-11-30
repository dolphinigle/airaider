---
id: E-0417
title: Relic subtype icons and the Reliquary's building on the Batch API - 34 icons in nine 2x2 transparent sheets plus one building sheet
date: 2026-11-30
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one Batch API job of nine 2x2 transparent icon sheets and one building sheet draw the 34 relic subtypes (D-1103 point 727) and the Reliquary's tier pictures (D-1179), the last missing room and relic art?
verdict: Yes. One batch of 10 sheets ($0.0376 at half price, 4.7 minutes) gave all 34 subtype icons and the Reliquary's sheet and four tiers. All 36 icon cells cut cleanly at 256x256 with a transparent border, so neither second take was needed. Two Reliquary tiers kept a 5 px strip of gutter and were tightened in code; one tier's flag is a dark stone wall, not a gutter. Every subtype and every building tier now resolves to its own file, and the Relic menu draws relics by subtype. Placeholders, not scrutinized.
decisions: []
commit:
---

## Question

The designer (D-1103 point 728, verbatim): "also do generate the mssing room images / relic icons", then "use batch api".

Two pieces of art were missing:

- **The Reliquary's building pictures.** The Reliquary is the Inn for relics (D-1179, D-1181): its Artisan crafts one relic a week. It was the only building without `v5/public/img/buildings/<slug>{,-t1..t4}.jpg`, and E-0415's check reported exactly its four tiers missing.
- **A picture for each relic subtype.** The final table has 34 subtypes (D-1103 point 727). Only the six Types had pictures (`v5/public/img/relics/`, E-0214 and E-0416).

These are placeholders, as in E-0415 and E-0416: one pass, with no re-rolls beyond the two spare cells. Checks are by code. One contact sheet was opened to confirm that the cutter worked.

## Setup

- **`gen.mjs`**: E-0416's batch pipeline, plus E-0415's building-sheet request. It sends one JSONL of 10 `/v1/images/generations` requests as one Batch job (`batch_6b0d3bd27a0c81908c3f0f50528fdffe`, `state.json`). Every request asks for `gpt-image-2.5-sunburst`, low, 1024x1024, PNG. The nine icon sheets ask for **`background: "transparent"`**; the building sheet does not. The prompts are verbatim in `prompts/`.
  - **Icon prompt:** E-0416's 2x2 icon prompt. Its "Use" line says these are kinds of relics a mercenary can hold, shown at about 20 to 40 px, so each must read at a glance as what it is. It keeps "distinct colours from the other icons" and asks for a fully transparent background, with no magenta key.
  - **Building prompt:** `v5/scripts/gen-building-sheets.mjs` `promptOf`, verbatim. The Reliquary's new entry in `v5/scripts/building-subjects.json` uses its toggles as the tier beats, as E-0415 did:
    - T1: a timber shed with a workbench and a shelf of old relics.
    - T2 (Polishing Balm): jars of salve and cloths, plus a table holding a broken relic to remake (the material).
    - T3 (Blessed Wash): a basin of glowing holy water.
    - T4 (Curio Cabinets): glass-fronted luxury-wood cabinets.
  - **What each icon shows:** each subtype takes a colour and silhouette apart from its Type's own icon and from its neighbours on the sheet.

    | Sheet | Icons |
    |---|---|
    | 1 | Melee Weapon (battle axe), Ranged Weapon (longbow and arrow), Firearm (flintlock pistol), Armour (breastplate) |
    | 2 | Restraints (iron manacles), Tool (hammer and tongs), Tableware (pewter plate, cutlery), Contraption (brass clockwork box with key) |
    | 3 | Cape (red cape, gold clasp), Hat (purple plumed cavalier hat), Boots (tall brown boots), Gloves (tan cuffed gloves) |
    | 4 | Clothes (sky-blue belted tunic), Accessory (gold amulet, teal gem), Chair (carved oak chair), Table (round table, lace cloth) |
    | 5 | Storage (iron-bound chest), Bed (bed with blue quilt), Lighting (brass lantern), Valuables (gold coins and a ruby) |
    | 6 | Curio (brass orrery), Ingredient (herbs and a red mushroom), Potion (pink potion bottle), Material (ore chunk and silver ingot) |
    | 7 | Scroll (sealed scroll), Map (treasure map with an X), Book (green book, gold clasp), Journal (strapped journal and quill) |
    | 8 | Recipes (open booklet with a wooden spoon), Painting (portrait on an easel), Statue (marble bust), Tapestry (red and gold lion hanging) |
    | 9 | Instruments (golden harp), Trophy (mounted stag head), and two second takes: Curio#2 (a glass eye on a brass stand), Clothes#2 (a red tunic on a hanger) |

  - **Second takes:** they went to Curio and Clothes, the two least specific shapes. A second take ships only if its first take fails the code check.
- **`cut.py`**:
  - **Icons:** E-0384's `cut-alpha.py` on a 2x2 grid, as in E-0416. It cuts on the sheet's real alpha, with gutters found from the alpha profile, then trims, centres and outputs 256 px. Shipped icons go to `v5/public/img/relics/sub/<subtype, lowercase, spaces as hyphens>.png`; this folder keeps them apart from the Type files (`curio.png`).
  - **Building:** E-0379 `cut.py`'s gutter finder, as in E-0415. It writes the sheet as `reliquary.jpg` and the tiers as `reliquary-t1..t4.jpg` at 512 px. A new `tighten` step then moves each cell edge inward, at most 16 px, while its line is still plain gutter (grey mean under 30 and std under 3, darker and flatter than any wall). A moved cell is cropped again and rechecked.
  - The script writes `measure.json`.
- **`contact.py`**: draws one contact sheet, `samples/contact.png`. It shows the 34 icons at 96 and 32 px on a dark brown, then the four tiers.
- **`check.mts`** (`cd v5 && npx tsx ../experiments/E-0417-relic-subtype-icons-and-the-reliquary-on-the-batch-api/check.mts`): runs `subtypeImg` from look.ts over the 34 subtypes (each must reach its own `img/relics/sub` file, not the Type fallback) and `buildingImg('Reliquary', 1..4)`. It reports any missing file and any shared picture.
- **Wiring:**
  - **`v5/src/web/look.ts`:** `subtypeImg(subtype?, type?)` returns `img/relics/sub/<slug>.png` when the subtype is in the static set of the 34 drawn files (`SUB_IMG`), else falls back to `typeImg(type)`.
  - **`v5/src/web/TypeIcon.tsx`:** takes an optional `subtype` prop. It tries the subtype picture, then the Type picture, then the emoji, in the same onError pattern.
  - **`v5/src/web/screens/Relics.tsx`:** a new `RelicPic` draws a relic by its subtype, with its Type icon as a small round badge in the bottom-right corner (CSS `.rl-pic`, `.rl-tbadge` in `relics.css`). The Type decides the fit, so it stays readable. When the subtype has no picture, RelicPic draws the Type picture with no badge. It is used on the shelf tiles, the unit sockets and the material slot; the drag ghost takes the subtype picture too.
  - The tile's "Type · Subtype" label is unchanged. No engine file was touched.

## Result

- **Batch:** the job was done in 4.7 minutes. All 10 requests returned an image, with nothing refused.
- **Cost:** $0.00369 to $0.00376 an icon sheet and $0.00403 for the building sheet, **$0.0376** in total (sync price $0.0752). The numbers come from each response's `usage` (`cost.json`).
- **Icon cuts:** 36 cells, 0 flagged. Every source sheet is RGBA, every icon is 256x256 and every icon's border is at alpha 0.
  - Coverage runs from 0.16 (Ranged Weapon, a thin bow) to 0.65 (Storage).
  - The alpha gutters sat up to 44 px off centre: sheet 4's row at 477, sheet 5's column at 478 and row at 468, sheet 9's column at 487. The finder followed them.
  - On sheets 5 and 8, the row cut crosses 45 and 48 opaque pixels. These are a piece reaching over the line, which cut-alpha gives whole to its own cell. Every border is still clear.
- **Second takes used:** none. Both stay unused in `samples/icons/` (`curio_2.png`, `clothes_2.png`).
- **Building cuts:** all 4 boxes are 482 to 494 px wide and 491 to 501 px tall.
  - The sheet's row gutter is a double line: dark, a light line at y 505 to 506, then dark again. E-0379's finder cut on the light line, which left about 5 px of near-black gutter (grey 1 to 13, std 1) under tiers 1 and 2. `tighten` moved both bottom edges from 505 to 500, and both then pass.
  - Tier 4 stays flagged. Its edges are the room's dark grey stone wall (grey 56 to 61, std 6 to 7), not a gutter: the same false flag E-0415 noted for dark walls.
  - All five files are at the expected size: the 1024 sheet and four 512 tiers.
- **Look:** one contact sheet (`samples/contact.png`) was opened to check the cutter. Every icon is whole with no fringe, each reads at 32 px, and the four tiers are cut clean with no gutter strip. One GUI pass (`v5/test/gui/relics.mjs` on port 5199, AI off) passed all 9 checks with no console errors. It showed the subtype pictures with their Type badges on tiles and sockets; relics whose subtype is on the engine's older list (Robe, Weapon) fall back to the Type picture.
- **Resolve checks:**
  - E-0417: 34 subtypes plus the Reliquary's sheet and 4 tiers, 0 missing, 0 shared.
  - E-0415: goods 112, tiles 128, buildings 48, 0 missing.
  - E-0416: 6 Types, 0 missing.
  - `npx tsc --noEmit -p .` exits 0.
- **Files:**
  - `v5/public/img/relics/sub/*.png` (34 icons)
  - `v5/public/img/buildings/reliquary{,-t1,-t2,-t3,-t4}.jpg`

## Verdict

One batch for under four cents gives every missing room and relic picture: the Reliquary's four tiers and an icon for each of the 34 final subtypes. E-0416's transparent 2x2 pipeline carried over unchanged, and nine sheets of four cut without a failure. E-0379's gutter finder can stop on a light line inside a double gutter, and a strict "still plain gutter" inward step fixes that in code. Once the engine moves to point 727's subtype list (D-1183), every relic will draw its own picture; until then the older names fall back to their Type's.
