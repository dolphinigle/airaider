---
id: E-0205
title: Top-view tile pictures for the 13 other production buildings, plus attribute and class icons, nine 3x3 gpt-image-2 low sheets and one keyed icon sheet
date: 2026-11-13
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does the D-0550 3x3 recipe give every tiled building's missing top-view pictures, and the five attribute icons, in one call per sheet with no re-rolls?
verdict: Yes. Ten calls, $0.079 in total, gave all 75 missing tile pictures (every tiled building now has one per good plus empty, and winter where food halts) and nine transparent attribute and class icons; every sheet is usable as drawn.
decisions: [D-0560]
commit:
---

## Question

The designer (2026-11-13, verbatim, D-0560): "wait... the "hands on the field" part shows icons? i thought we agree in the mocks to show icon at top left and a cute image (liek the farm) in the tile?" and "you can use the same image generator to generate icons for the attributes too (str etc)". Only the Farm and the Kitchen had top-view tile art (E-0196, E-0197); the other 13 tiled buildings fell back to the good's icon on a flat colour. A sheet failed if the grid broke, a panel drew the wrong thing or text, or the look did not sit beside the Farm's.

## Setup

- `gen.mjs <1..9>`: one gpt-image-2 call per sheet (quality low, 1024x1024), the E-0197 top-view prompt shape. The 75 missing cells (every tiled building's goods from `BUILDINGS` plus their yield upgrades, `empty` for each, `winter` for Pasture and Hunter's Lodge, which halt food in winter like the Farm, and the Kitchen's feast and sweets) are packed nine to a sheet across buildings, so ten calls cover what one-sheet-a-building would need 17 for. Each panel line names its building's ground (a table `G` in the script: pasture grass, forest floor, dirt yard, rock, flagstone, plank floors, sooty stone, ice, marble, basalt with runes, ash, brass-studded stone), so a building's tiles match each other. Sheet 9 had only the Laboratory's three cells, so its six spare panels asked for two more takes of each (no extra cost).
- Cells are cropped with ffmpeg at an 8 px inset to 325 px JPEG (`-q:v 3`), the Farm's size and format, into `v5/public/img/tiles/<building slug>-<good, spaces as hyphens>.jpg`.
- `gen-icons.mjs`: one call, the E-0198 recipe (pure magenta ground, `output_format: png`), nine icons: STR (flexed arm), DEX (dagger flick with a feather), CON (red heart on a steel shield), INT (open book with a spark), CHA (smiling gold theatre mask), then Melee (sword), Ranged (bow and arrow), Black magic (dark purple flame orb), White magic (gold sparkle in a halo). Cut to 256 px transparent PNGs by `cut.py` (E-0198's, with the seed and fill distances as `SEED` / `FILL` options), saved to `v5/public/img/attrs/` and `v5/public/img/classes/`.
- Key: the scripts read `OPENAI_API_KEY` from `.env` (in a worktree, pass it in the environment); never printed.

## Result

- Ten calls, all status 200, $0.07892 in total (`cost.json`: tile sheets $0.0078-0.0081 each, icons $0.0077). No re-rolls.
- Samples: `samples/sheet-1.jpg` to `sheet-9.jpg` (tile sheets), `samples/icons-sheet.jpg` (raw keyed sheet), `samples/icons-on-grounds.png` (the nine cut icons on checker, dark, cream and green).
- Every panel draws its brief, the grids held, no text. Order: 1 Pasture (milk stall with cow, butcher rack, hide frame, sheep and wool, skeps, compost bin, boar pen, empty paddock, snowy paddock); 2 Hunter's Lodge (herbs, spit roast, pelts, pond and fish, cold fire ring, snowy ring) and Work Yard (block and logs, well, sand heap); 3 Work Yard empty, Mine (coal pit with cart, quarry blocks, ore veins, gem crystals, rubble), Kitchen feast and sweets, Workshop empty; 4 Workshop; 5 Tailor; 6 Alchemy Lab; 7 Smithy and Tailor empty; 8 Alchemy Lab empty, Icehouse, Shrine, Ritual Site, Pyre; 9 Laboratory (the six spare panels came out as near-identical copies, so they add no choice).
- Weaker spots, usable but worth a designer look: the Tailor (sheet 5) and some workshop stations are drawn as tables seen at three-quarters rather than straight down (like the Kitchen's bread and cheese stations); the Kitchen feast and sweets sit on a lighter, cleaner flagstone than the Kitchen's mossy one; the Work Yard and Workshop `empty` cells are plain.
- Icons: all nine read at 24-32 px. The default cut left the White-magic halo's glow-tinted magenta inside the ring; a wider cut (`SEED=110 FILL=190`) cleared it but also ate the Black-magic flame's violet core, so White magic uses the wide cut and the other eight the default.
- In the GUI (scratch Vite on 5201, AI off, the goods-base save at week 31): the Mine, Workshop, Work Yard and Hunter's Lodge cards draw every tile as a top view with the icon chip, no flat tiles, no failed image loads; every one of the 88 tiled building and good pairs (plus empties) resolves to a file.

## Verdict

The 3x3 recipe covers a whole building family in about a cent a sheet, and packing cells across buildings (each panel naming its own ground) keeps the look per building while cutting calls. For keyed icons with glows, cut per icon: a glow tints the key colour past the default seed distance.
