---
id: E-0463
title: Embassy tile pictures: one top-view tile per faction lobbied, plus empty
date: 2026-12-06
status: done
type: lab
question: Can E-0379's 2x2 tile-sheet recipe, at medium, give the Embassy a distinct top-view tile for each of the nine factions it lobbies and an empty one?
verdict: Yes. Three medium sheets ($0.046) cut cleanly into ten game tiles (and two spare takes); placeholder art, no per-image judging.
decisions: []
commit:
---

## Question

The designer, verbatim (2026-12-06, D-1103 point 1103): "pls add images for the embassy tiles". The Embassy's tiles each lobby one faction (the tile's key is that faction's favour, D-1122) and the Tiles screen drew only the favour icon on a flat ground. Every other tiled building has top-view pictures (E-0205, E-0379, E-0415).

## Setup

- `gen.mjs <1..3>`: one direct call a sheet, `gpt-image-2.5-sunburst`, medium (D-1203), 1024x1024, the E-0379 tile prompt with an Embassy ground ("polished cream marble floor with a strip of red carpet"). Each panel: an envoy's receiving table in the faction's banner colours, a small flag with its mark (data/factions.ts), and that people's gifts; plus a bare table for `empty`. Sheet 3's last two cells are second takes (horde, empty). Prompts in `prompts/`.
- `cut.py`: E-0379's gutter finder (imported), 325 px JPEGs to `v5/public/img/tiles/embassy-<faction id|empty>.jpg`; second takes and cut overlays to `samples/`.
- Wiring: `v5/src/web/look.ts` `TILE_ART.Embassy` = every favour key and `empty`, each favour key's file its faction id. Test `v5/test/embassy-tiles-art.test.ts`.

## Result

- 3 sheets, all status 200, $0.0153 to $0.0155 each, **$0.046** (`cost.json`).
- All 12 cells cut inside their gutters; E-0379's check found no cut edge still on a gutter line.
- Placeholder art (the designer's E-0379 ruling for missing building and tile art): no per-image judging or re-rolls; samples in `samples/tiles-N.jpg`.

## Verdict

The tile recipe carries to a non-production building: a station per key on one shared ground. The Embassy's tiles now show their faction's table.
