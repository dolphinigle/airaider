---
id: E-0196
title: Production tile images: one gpt-image-2 low call draws a 3x3 sheet of nine field tiles
date: 2026-11-13
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can one gpt-image-2 low call draw nine usable top-down production-tile images in a 3x3 sheet?
verdict: One 3x3 call works (nine panels, $0.0078). Top-view textures are unclear small, so the UI uses two sets: top view plus bold icons (run 2, $0.0079).
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Designer, 2026-11-13: tiles in the production-tile mock should use generated images, drawn in one call as a 3x3 sheet to save money ("you can generate now for testing ... only use one call to generate 9 images, i.e., split evenly into 3x3 grid"). If the model merged panels, drew text or lost the grid, we would fall back to emoji or two calls.

## Setup

`gen.mjs` (this folder): one call, `gpt-image-2`, quality `low`, 1024x1024 (the project's image model, D-0400 and D-0313; the designer wrote "gpt-2-mini", read as this). The prompt is `raw/prompt.txt` (copied into gen.mjs): the building-sheet style line, nine panels (vegetables, flax, grain, fruit orchard, flowers, empty soil, winter field, forest plot, coal shaft). ffmpeg crops the nine cells with an 8 px inset.

## Result

In 196 output tokens... see `cost.json`: status 200, cost $0.00779, 20 s. The grid held, no text drawn, every panel matches its brief and the look matches `v5/public/img/buildings/farm.jpg`. Sheet: `samples/sheet.jpg`. Notes: the vegetable panel mixes cabbages and carrots in columns, the flax panel reads as blue-flowered plants, the winter and empty-soil panels are distinct. Cells are about 325 px square, enough for the mock and for a card tile at 2x.

### Run 2: icons (designer, 2026-11-13: "the images are bad, very unclear from first glance" and "you probably want two images in the production ver: a top view of the farm and icons")

The top-view tiles (run 1) are full-frame textures: crops look alike at 96 px and unclear at 44 px. A second call (`gen-icons.mjs`, same model, size and quality, $0.00786, `cost-icons.json`, sample `samples/icons-sheet.jpg`) drew nine bold icons on flat colour backgrounds: carrot and cabbage, flax bundle, wheat sheaf, apple and orange, bouquet, dirt mound with hole, frosted mound with ice crystal, logs and axe, pickaxe and coal. They read at a glance. The production UI will use both sets: top view for the board and map, icons for the palette, chips, picker, summary cards and the corner of each tile. Also fixed in the mock: not-done tiles keep their colour (border, badge and caption bar), the grey-out is gone.

## Verdict

One 3x3 sheet is a good way to batch minor art (as D-0400 says for 2x2). Quality is enough for tile images. No decision proposed; the images feed the production-tile UI mock (D-0549).

## Next

Optional. The follow-up it suggests.
