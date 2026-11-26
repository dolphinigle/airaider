---
id: E-0408
title: World map painting trial: gpt-image-2.5-sunburst paints over the code layout
date: 2026-11-26
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does gpt-image-2.5-sunburst, given the code's colour layout as a reference image, paint a good-looking world map that keeps the layout's regions, faction homes and themed regions?
verdict: Yes. Painting over the code layout keeps it to within about a cell, with no marks painted. Scale comes from the 3072x2048 canvas plus an input that names every place in tiny text and sizes each city as a circle (round 3: high $0.11, medium $0.04); only the savanna trees are still drawn big.
decisions: [D-1103]
commit:
---

## Question

The designer asked to try "gpt 2.5" on the World Map page's painting step (D-1103 points 452-454): code draws a colour layout (biomes, red dots for the 9 faction homes, magenta outlines for themed regions), and the image model paints over it. Does it follow the layout closely enough for the Haiku read (step 4) to only correct small drift, and does it paint the special places where they are marked?

## Setup

- `layout.mjs 1`: world #1 of the World Map Grid mock (`docs/design/world-map-grid.artifact.html`, 30 × 20, homes at compass points), plus 2 themed regions for the hint test: the largest jungle patch (spider webs) and the largest marsh patch (glowing ooze), neither with a home. Output: `layout-1.json`.
- `draw.py`: the 1536 × 1024 layout image (`layout-1.png`): flat colours chosen to be far apart, patches rounded by a mode filter, red dots with white rings, magenta outlines.
- `prompt.mjs`: the World Map page's prompt filled in (`prompt-1.txt`): what each colour is, one landmark line per red dot by compass direction, one mood line per magenta outline, small details, and a closing line saying the painting shows no text or marks.
- `paint.mjs 1 medium|high`: gpt-image-2.5-sunburst, `/v1/images/edits`, the layout as the one input image, 1536 × 1024, direct (a trial). Cost in `cost.json`.
- `overlay.py`: the layout's biome borders (white) and home spots (red rings) drawn over each painting, to measure the fit.
- Gallery: `gallery.artifact.html`, published at https://claude.ai/artifact/GTonsN5UCF53LcnhR72GKM.

## Result

- **Files:** the full PNGs are in `raw/` (gitignored); the JPEGs are kept.
- **Cost:** high $0.057 (52 s), medium $0.026 (29 s); $0.082 in all.
- **Fit (overlays):** the coast and region borders follow the layout to within about one cell in both. The homes sit 0 to 1.5 cells from their dots; the bonfire lodges (north-west) and the Nordic town (north) are painted a little north of theirs.
- **Special places:** all 9 landmarks were painted and are recognisable (fur lodges around a bonfire, a Nordic town on the ice by a fjord, an elven tree city, a walled castle city, a volcano fortress with lava falls, a Japanese castle town by a river, an orc war camp, a stilt-house harbour, a domed oasis city). The spider-web jungle and the glowing-ooze marsh are inside their outlines.
- **Not painted:** no text, borders, dots or outlines. Extras: small islands, clouds over the sea corners (high), waterfalls on the cliffs.
- **High vs medium:** high is busier and richer, with more small villages and ruins. Medium is softer, with cleaner separations between regions.

## Round 2 (D-1103 point 456)

The designer: "good but can you ask to make its scale better, right now its scale looks bad, e.g., the forest looks tiny" / "and give hints on all regions i think. i think you can just, in the "input" image, write down what the cells / group of cells are directly".

- `layout-labels.mjs 1 > layout-2.json`: the same world, with each biome's LOCATIONs regrouped by enemy type (a stand-in for Haiku's grouping). Every group of 2 or more territories of one enemy in one patch gets a word: the theme its places were painted for (`THEME`, 23 enemy types, such as GIANT WEBS, BONE FIELDS, WARPED LAND). Homes get a short red name.
- `draw.py` writes the words on the layout (`layout-2.png`): 9 home names and 35 region words. 11 groups had no room and were dropped, and the JSON keeps only the drawn words so the prompt's key matches.
- `prompt.mjs` v4: the scale of a whole continent (forests as one canopy of countless tiny trees, everything the size of a few brushstrokes), what the words are (notes to paint, never text), one line per home and one line per region word.
- `paint.mjs 2 medium|high v4`, and with `SIZE=2304x1536` or `SIZE=3072x2048`.
- A first run of scale-only prompts (v2, v3) was stopped by the designer before any image came back; its prompts are in `raw/`.

Round 2 results:
- **Cost:** 1536 high $0.058, 1536 medium $0.027, 2304 medium $0.033, 3072 medium $0.041. With round 1, $0.24 in all.
- **No words painted** in any of the four.
- **Themes:** many region words show where written: tentacles and purple rifts, a skull and bone arches, a broken machine wheel, spider webs, man-eating plants, standing stones, vampire spires. Not every one of the 35; high at 1536 shows the most.
- **Scale:** the scale words alone changed little at 1536 × 1024, and the extra themes crowd the land. **The 3072 × 2048 canvas is what helps:** forests read as one dense canopy of small trees, and the taiga and jungle look like real forests. Cities and themed landmarks are still drawn large.
- Not measured this round: the fit to the layout (no overlay); by eye it is like round 1.

## Round 3 (D-1103 point 457)

The designer: "ok i think larger canvas is good. but i think you want to write ALL the details in tiny fonts though, or highlight the squares etc. and in the txt prompt you can clarify what they mean?" / "for example, that scaling is terrible in orc vs castle" / "that orc camp is as large as the castle...".

- `layout-labels.mjs 1 > layout-3.json` now also lists every territory (`terr`). `draw3.py` draws the input at the painting's own size, 3072 × 2048: thin dark lines between territories on the grid, each territory's LOCATION name in tiny text (14 px) at its middle cell, and each faction city as a red circle sized to the city (`SIZE`: from 0.95 cells for the castle capitals down to 0.4 for the wolfkin village and 0.45 for the orc camp), with its size word for the prompt.
- `prompt.mjs` v5: what the colours, lines, tiny names and circles mean; each place painted small inside its own area; each city fills its circle and no more, with its size word ("a small camp", "a great walled capital"); one scale throughout; none of the marks in the painting.
- `SIZE=3072x2048 node paint.mjs 3 medium|high v5`.

Round 3 results:
- **Cost:** high $0.112, medium $0.040. All rounds: $0.39.
- **City sizes now differ as asked:** the orc camp and the wolfkin village are small, and the castle capital, the Japanese castle city and the elven city are large. That holds in both.
- **Places:** high scatters many small places over the land (ruins, a lighthouse, jungle temples, towers), reading more like a continent. Medium shows fewer.
- **No text, lines or circles painted.**
- **One scale slip left:** at full size the savanna's acacia trees are drawn big, almost a quarter of the orc camp.

## Round 4: a biome and a plain look per LOCATION (D-1103 points 458-459)

The designer found the round 3 input weak (point 458: names differing from the mock, themes missing, jargon names, names on the wrong land) and approved the fix: "go ahead."

- `looks.mjs`: one Sonnet call per LOCATION (`claude -p --model sonnet`, no tools, single shot, 3 at a time) with its name, type, enemy (and the enemy's look), rooms and curios, and the 13 land biomes. It answers the biome where the place most naturally sits and a plain look of 2 to 4 words ("icy castle", "spider-infested forest"). Answers in `looks/`, log in `looks.log`. All 230 answered (3 in a trial, 227 in the run), none failed.
- Counts: hills 34, forest 32, waterside 26, mountains 24, desert 23, plains 22, riverlands 22, volcanic 13, tundra 11, marsh 8, savanna 7, jungle 5, taiga 3.
- Samples: "frozen vampire ice palace", "termite-mound ruined city", "smoking clockwork mill town", "wreck-strewn dragon cove", "witch-burning town with pyres", "orc war camp".
- `v5/scripts/port-locations.mjs` now reads `looks/` into `locations.json` as each LOCATION's `biome` and `mapLook`. The file is otherwise unchanged (checked), the engine does not read the fields yet, and tsc passes.
- **The World Map Grid mock** (docs/design/world-map-grid.artifact.html) now embeds each LOCATION's biome and look and builds its map from them. Each biome's land quota is in proportion to its places plus homes. The biomes grow fairly: the one furthest from its quota grows next by its cheapest frontier cell, a blocked one starts a new patch where it fits best, and waterside grows first along the coast. Each biome gets exactly as many territories as its places. Within a biome, places are sorted by enemy over territories walked patch by patch, so one enemy's places sit together. On 30 worlds: 239 territories every time, every place on its own biome, none without room, about 32 patches a map. A tweak that seeded blocked biomes near their own land gave 43.5 patches, so it was dropped.
- `layout-labels.mjs` no longer regroups (the mock does), and `draw3.py` writes each territory's plain look. `layout-4.png` is the mock's world #1: in the south-west the jungle holds "web-covered hive temple" and "giant insect hive mound", insect places sit together, and the volcano has "demon forge lava chasm". Some looks wrap to 3 or 4 lines, and a few long words are clipped at the cell edge.
- Not painted yet: the input is shown to the designer first (gallery v5).

## Round 5: the round 4 input painted (D-1103 point 460)

The designer: "ok go ahead and try. do tell in prompt to make the saling good."

- `prompt.mjs` v6: the round 4 input's marks explained (plain looks as the tiny words), and the scale as a ladder from smallest to largest. A tree, house or tent is a speck and trees are never drawn large. Each place is a small cluster covering about a third of its area. The cities are the largest buildings, each filling its circle. Ranges, forests, deserts and lakes span many areas.
- `SIZE=3072x2048 node paint.mjs 4 medium|high v6`. Cost: high $0.112, medium $0.040; all rounds $0.54.
- **Scale reads right** in high: forests and jungle are canopies of tiny trees, places are small clusters on open land, the orc camp is small and the castle capital large. Medium draws more places, its land is busier, and its orc camp is a little larger.
- **Looks:** many places came out as generic towers, temples and ruins. At full size in the south-west, the webs of "web-covered hive temple" and the insect mounds do not show.
- **Fit (`overlay-4-high.jpg`):** looser than round 1. Most borders are within 1 to 2 cells and the cities within about a cell, but the volcano spreads beyond its area and the north-west coast moved.

## Round 6: a grander scale (D-1103 point 461)

The designer: "need to make the scale even grander i think, the forest shouldnt look like theres only 10 trees wide? can you try?"

- `prompt.mjs` v7 asks for a continent a thousand miles across seen from the edge of the sky, every forest hundreds of trees across "like moss or velvet", and each place a tiny cluster about a fifth of its area. `SIZE=3072x2048 node paint.mjs 4 medium|high v7`: $0.040 and $0.112.
- **No change:** at full size the jungle is still about 20 trees across. The model draws a tree at roughly the same pixel size whatever the words say, so wording cannot make the scale grander.
- **The resolution lever (ready, not run):** `tiles.py cut` splits the painting into 4 overlapping 3:2 quarters (1728 × 1152 each, `raw/tiles/`). `tile.mjs` repaints one quarter at 3072 × 2048 with the same scene kept and finer detail, and `tiles.py join` blends the quarters into one map of about 5460 × 3640. Trees keep their pixel size, so they come out half as big relative to the map. **The run stopped:** the OpenAI account has no credits left (`credit_balance_exhausted` on all 4 calls; nothing billed).
- Spend so far: $0.69 in all.

## Verdict

The layout-guided painting works: one call per map, about $0.03-0.06, best at 3072 × 2048 for scale, keeps the layout well enough for the Haiku read to correct the drift, and paints the special places where they are marked. The art style is a generic painterly fantasy atlas; the designer judges whether it fits the game's look (the mercs' style strip, E-0393, could be added as a second input).

## Next

The designer accepted the current painting (D-1103 point 462); the recipe is on the World Map page. Parked: round 6b, the quarter repaint, once the OpenAI account has credits again (4 calls, about $0.16 at medium). Open: whether the places' themes need to show more (they came out generic), and the looser fit. Then the Haiku read (step 4) on one painting, to see how many cells drift. The issues, the levers and the steps to remake the map with these scripts are on the World Map page, "Known issues, and how to remake the map" (D-1103 point 463).
