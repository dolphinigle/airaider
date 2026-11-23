---
id: E-0391
title: Enemy sprite sheets second layout: three rows, the 2 m line, five sample types
date: 2026-11-23
status: running
type: lab
question: Does the second foe sheet layout (three rows of narrow, narrow, wide; the mercs' 2.2 m box with the head line capped at 2 m; the sheet alone) draw cleanly on the five sample types?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 172), on E-0388's gallery, verbatim: "sprites: Looks decent. i think we want to go with yuour suggestion though, instead of allowing them to go 3m, for the super tall ones we just let them scale at 2 then resize them. this is because we want LARGER frames for most. so i suggest this layout of three rows: base-1, wind-up, attack (2 rows) | base-2, wind-up cast, cast (2 rows) | damaged, victory, crops (2 cols) -- all the 2 rows i maent 2 ocls. -- sheet alone is good. again just redo for these selsection no need to do everything first." And (point 173): "generating a SECOND SET of batch api for sample sprites".

So: do the five sample types (Greenskins, Beasts, Skeletons, Slimes, Dragons) draw on the new grid with all nine boxes in place, heads on the 2 m-capped line, a wide corpse lying full length and a new victory pose, on the sheet-alone path with the merc style strip? A sheet that loses boxes, ignores the line or draws a non-magenta background would send the layout or the prompt back before the other 17 types.

## Setup

- **The sheet** (1280 × 1024): three rows of 341 px (the mercs' rows), each two narrow boxes (320 px) and one wide box (640 px). Row 1: base-1 (idle A), attack wind-up, attack (wide). Row 2: base-2 (idle B), cast wind-up, cast (wide). Row 3: damaged, victory, defeated (the corpse, wide). The wide boxes are last in their rows (findings: a wide box last in its row draws on the grid).
- `make-template.py`: E-0388's template on the new grid, with E-0211's margins (the top 2 px under the row's top, the ground 8 px over its bottom: 330 px for 220 cm at full size; drawn at full size with 2 px lines, shrunk nearest-neighbour to 640 × 512). The yellow head line goes at min(height_cm, 200) in every narrow box. Files: `templates/t-<line cm>.png`.
- `foe-prompt.mjs`: E-0388's sprite-only prompt with the merc style strip, the layout, frame order, FRAMES and SCALE lines rewritten for the grid, everything else (the mercs' MINI with the head-share number, NO_TEXT, LAYERS, the adult and monster rules, the hurt lines) kept. A figure over 2 m gets "this figure is drawn as if it were 2 m tall (the game enlarges it later)" with the line at 91% of the box. The corpse box: "lying full length along the wide box at the same scale as the standing boxes, the whole body and its gear inside the box" (the mercs' sheet has no corpse box, so the wording follows their wide attack slot: a box twice as wide, the whole move inside it). Prompts are 914-1,100 words (`node run.mjs prompts <id>`).
- `specs.json`: the five E-0388 specs, unchanged but for two poses written by Claude under E-0206 `pose-writer-rules.md`: a new `victory` (one narrow box, raised paws or fists at head height or below, the weapon planted or upright) and the corpse rewritten to lie full length (head to the left, feet or tail to the right).
- Heights and the game scale (height_cm / 200 when over 2 m):

  | Type | Figure | height_cm | Head line | Game scale |
  |---|---|---|---|---|
  | Greenskins | Orc bruiser | 205 | 200 | 1.025 |
  | Beasts | Grizzly bear | 240 | 200 | 1.2 |
  | Skeletons | Skeleton warrior | 180 | 180 | 1 |
  | Slimes | Green slime | 130 | 130 | 1 |
  | Dragons | Red drake | 270 | 200 | 1.35 |

- `run.mjs`: E-0388's runner, sheet alone: one images/edits call a type, the template and `style-ref.png` (E-0388's four cut merc idle frames) as the input images; gpt-image-2.5-sunburst, quality medium, 1280 × 1024, Batch API (run `set2`). No direct trial (the template is drawn by code and checked by eye before sending), no re-rolls, no per-sheet review, no dollar cap (point 170); `cost.json` logs every call.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
