---
id: E-0441
title: Recipe tiles: a picture for each recipe of a multi-recipe good
date: 2026-12-03
status: done
type: lab
question: Can one Batch API job draw a distinct production tile for each recipe of the 17 goods that have several recipes in one building (36 tiles)?
verdict: Yes, one medium batch ($0.066) drew all 36 recipe tiles, each pair distinct (cow vs goat, pigs vs hens, sheep vs alpaca)
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-12-04, verbatim): "for tiles that have multiple recipes, pls make each recipe image different. for example, you can get milk from vegetables and grain. you can make one cow one goat for example." Tile pictures were one per good (look.ts tileImg), so both recipes of a good (milk/vegetables, milk/grain) showed the same tile. Each recipe's picture shows its own input or animal, so the two of a good never look alike. Placeholders like E-0379 and E-0415: one pass, checks by code (clean cuts, every key resolves); the designer picks any re-rolls.

## Setup

- **The list**: every building and good where `tileKeys` (engine/base/tiles.ts) gives more than one key: 17 goods, 36 recipe keys (Pasture milk, meat, wool; Tailor basic clothes, hats, cloak; Smithy iron; Alchemy Lab oil, dye, poison; Kitchen gruel, soup, meal ×4, preserved food, feast; Brewery moonshine; Scriptorium parchment).
- **`gen.mjs`**: 9 sheets of four, each recipe pair side by side so the two contrast; each panel shows its recipe's own input or animal (milk: a cow at a vegetable trough, a goat at a grain box; meat: pigs on vegetable scraps, hens on grain; wool: sheep on turnips, an alpaca on grain). E-0379's top-view tile prompt on each building's E-0205 ground; the Pasture sheets allow farm animals (no people). gpt-image-2.5-sunburst, **medium** (D-1203), 1024x1024, PNG, one Batch API job (`batch_6b11ba87b1bc81908736a2e8d6097ef8`, `state.json`). Prompts verbatim in `prompts/`.
- **`cut.py`**: E-0379's gutter finder, 325 px tiles, to `v5/public/img/tiles/<building slug>-<good>--<inputs>.jpg` (look.ts `recipeFile`: "meal/vegetables+eggs+fish" → "meal--vegetables-eggs-fish"); overlays in `samples/`.
- **`check.mts`** (`cd v5 && npx tsx ../experiments/E-0441-*/check.mts`): every recipe key resolves through look.ts `tileImg` to its own file.
- **Wiring**: look.ts `RECIPE_ART` and `recipeFile`; `tileImg` takes a tile key (a recipe key without its own picture falls back to its good's); the Tiles screen draws a tile by its key (`c.key`), and the tile picker's recipe rows show the recipe's own picture.

## Result

- **Batch**: done in 5.5 minutes; 9 of 9 sheets, none refused. **$0.0664** at half price (`cost.json`).
- **Cuts**: 36 cells; one flagged (Smithy iron/ore+coal: the dark sooty floor along an edge, the pattern of E-0379's and E-0415's known false flag on Smithy tiles; its box is 493 x 497, inside the usual size).
- **Resolve check**: 36 recipe keys, 0 without their own picture; tsc exits 0.
- **Content** (Haiku describing each panel literally, never told what it should be): every panel matches its line and every pair differs: a black-and-white cow at carrots and cabbages vs a white goat at a grain trough; pink pigs at turnips vs brown hens at grain; white sheep vs a brown woolly animal at grain; a hide on a frame vs a flax paper vat; linen tunics vs knitted sweaters; straw hats vs felt hats; a waxed brown cloak vs a red velvet one; a log-fed kiln vs a coal smelter with bellows; fish oil vs linseed oil; flower dyes (pink, yellow) vs mushroom dyes (brown, violet); a green flower poison vs a red toadstool one; a grog still vs a mead still with honey; oat porridge vs carrot mash; fish soup vs mushroom soup; four different plated meals; salted fish crocks vs pickles and sauerkraut; a feast with a jerky platter vs one with jars of preserves. No people, no text, nothing cut off.

## Verdict

Yes: one medium batch (9 sheets, $0.066, 5.5 minutes) drew a distinct tile for every recipe key, each showing its own input or animal. Drawing the two recipes of a good side by side on one sheet, each with its input named, kept every pair apart. Placeholders: the designer picks any re-rolls.

## Next

Optional. The follow-up it suggests.
