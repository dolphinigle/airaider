---
id: E-0408
title: World map painting trial: gpt-image-2.5-sunburst paints over the code layout
date: 2026-11-26
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does gpt-image-2.5-sunburst, given the code's colour layout as a reference image, paint a good-looking world map that keeps the layout's regions, faction homes and themed regions?
verdict: Yes. Both paintings look good and keep the layout to within about a cell; all 9 home landmarks and both region moods appear where marked, with no text or marks painted. High is richer, medium is softer; $0.057 and $0.026.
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

## Verdict

The layout-guided painting works: one call per map, about $0.03-0.06, keeps the layout well enough for the Haiku read to correct the drift, and paints the special places where they are marked. The art style is a generic painterly fantasy atlas; the designer judges whether it fits the game's look (the mercs' style strip, E-0393, could be added as a second input).

## Next

The designer's look at the gallery. Then the Haiku read (step 4) on one painting, to see how many cells drift.
