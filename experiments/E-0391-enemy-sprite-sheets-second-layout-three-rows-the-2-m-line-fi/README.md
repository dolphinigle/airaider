---
id: E-0391
title: Enemy sprite sheets second layout: three rows, the 2 m line, five sample types
date: 2026-11-23
status: done
type: lab
question: Does the second foe sheet layout (three rows of narrow, narrow, wide; the mercs' 2.2 m box with the head line capped at 2 m; the sheet alone) draw cleanly on the five sample types?
verdict: "All five sample types drew the three-row sheet cleanly on Batch ($0.071): nine boxes on every sheet, magenta kept, the head line where the template put it, a one-cell victory and a full-length wide corpse; figures over 2 m are cut at 2 m with their scale recorded for the game; the pixel scale per cm is unchanged from E-0388"
decisions: [D-1103]
commit: 856f8d416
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

- `contact.py`: `samples/contact-5.jpg` (the five sheets), `samples/compare-<type>.jpg` and `compare-all.jpg` (E-0388's sheet | this one); E-0388's gitignored `raw/set` lives only in the `/home/irvan/airaider-fix` checkout and was linked in read-only for this and the cutter's back-compat check, `samples/lineup.jpg` (the cut base-1 frames on one ground line at the game's scale, the tall ones enlarged by their recorded scale).
- `page/src.html` → `python3 page/build.py` → `page/index.html` (gitignored; the samples as data URIs, 2.4 MB, light and dark): the gallery for the designer, not published here.
- The cut: `v5/scripts/cut-foe-sheets.py set2 --exp E-0391 --out <this folder>/samples/frames --report samples/frames/report.json` (from v5/). Not into v5/public: the game is wired after the designer approves the layout.
- `run.mjs`: E-0388's runner, sheet alone: one images/edits call a type, the template and `style-ref.png` (E-0388's four cut merc idle frames) as the input images; gpt-image-2.5-sunburst, quality medium, 1280 × 1024, Batch API (run `set2`). No direct trial (the template is drawn by code and checked by eye before sending), no re-rolls, no per-sheet review, no dollar cap (point 170); `cost.json` logs every call.

## Result

**The batch (run `set2`, 5 sheet edits, 16.6 min, $0.0713, about $0.014 a sheet; `cost.json`).** All five came back; no failures. Contact sheet: `samples/contact-5.jpg`; old against new: `samples/compare-*.jpg`.

**Measured (the cutter's report, `samples/frames/report.json`).** 1.5 sheet px is 1 cm. "Base-1 top" is the topmost drawn pixel of base-1 against the drawn head line (+ under, − over); it counts horns, plumes and helmet spikes, which the prompt leaves out of the height.

| Type | Boxes found | Background (rim keyed, worst box) | Head line drawn / template (px in box) | Base-1 top vs line | Other standing frames (top vs line) | Cut canvas edges |
|---|---|---|---|---|---|---|
| Greenskins, 205 cm (x1.025) | 9 / 9 | magenta (76%, the cast's fire) | 27 / 26.6 | +26 (head about 17 cm low, knees bent) | base-2 +8, wind-up −25 (axe), cast wind-up +16, victory −9 | none |
| Beasts, 240 cm (x1.2) | 9 / 9 | magenta (80%) | 27 / 26.4 | 0 | base-2 +3, wind-up +4, cast wind-up −10, victory −11 (paws) | none |
| Skeletons, 180 cm | 9 / 9 | magenta (90%) | 56 / 55.7 | −7 (plume; skull under) | base-2 −12, wind-up −39, cast wind-up −57, victory −55 (raised sword) | none |
| Slimes, 130 cm | 9 / 9 | magenta (72%, the acid splash) | 134 / 130 | −40 (helmet spike; dome about on it) | base-2 −51, wind-up +10, cast wind-up −63, victory −62 | none |
| Dragons, 270 cm (x1.35) | 9 / 9 | magenta (78%, the fire) | 25 / 26.2 | +1 (horn tips) | base-2 −16, wind-up +9, cast wind-up −21, victory −21 (head raised) | attack: the tail 74 px past the left edge |

No teal or other background on any sheet (E-0388's teal hit 2 of 27; the grizzly was one of them, with its splash). The rim figure is the share of each box's inner rim that keys out; under 100% only where an effect or a body part reaches the rim.

**The scale for figures over 2 m.** The first cut scaled the orc, grizzly and drake up by height_cm / 200 inside the cut, onto the fixed 640 × 768 canvas (1280 for wide frames) the game's `FoeSprite` uses. The drake's tail and fire breath then left the canvas (attack 289 px, cast 1,122 px, base-2 70 px), and the grizzly's attack 124 px. So the cutter now cuts them at their 2 m size and writes `"scale": height_cm / 200` into `foe-art.json` (in `samples/frames/`), for the game to enlarge the whole sprite as it already enlarges a boss. `samples/lineup.jpg` shows the five base-1 frames with that scale applied: the bear stands about 237 cm, the drake about 276 cm to its horn tips.

**The cutter (`v5/scripts/cut-foe-sheets.py`).** It tells the two layouts apart by their row count (two rows: E-0388; three rows: E-0391) and cuts nine frames from the new one: idle, windup, attack | idle-b, cast-windup, cast | hurt, victory, corpse (the E-0388 names, plus `victory`). New options: `--exp`, `--out` (frames and `foe-art.json` go there, the game untouched), `--report` (per box: the box, the top and feet, the drawn and template head line, the head-top offset on the standing frames, the rim keyed, canvas-edge pixels). The wide corpse is placed with its box's centre on the wide canvas's centre. Back-compatible: on E-0388's `set` sheets (Greenskins, Beasts, Skeletons, Slimes, Dragons, Spirits) the new cutter writes the same 54 frames pixel for pixel as the old one.

**Seen in passing (Claude's reading; no per-sheet review, no re-rolls).** Every corpse lies full length with its head to the left (the orc on his back, the bear and drake on their sides, the skeleton a line of bones, the slime a long puddle); every victory fits one cell. The cast wind-ups and victories raise things above the line (a sword salute, a raised head), which the pose rules allow at head height and the model put a little higher. The orc stands short of his line in base-1 (bent knees). The drake's cast fire reaches its box's right line.

**Pixel size (Claude's reading of the numbers).** A 2.2 m box in a 341 px row is 1.5 px a cm, the same as E-0388's 3.3 m box in a 512 px row. Base-1 of the four big types measured 275–300 px top to feet (props included) against 312–398 px in E-0388; the slime grew from 200 to 234 px. The narrow boxes are wider (320 px against 256). So the second layout does not draw figures under 2 m at a higher resolution; only a box standing for less height would.

## Verdict

The three-row layout works on the five sample types: one Batch call each, nine boxes found on every sheet, the backgrounds magenta, the head lines where the template drew them, the new victory pose in one cell and the corpse lying full length in the wide box. A figure over 2 m drawn to the 2 m line keeps its whole pose on the canvas only if the game, not the cut, enlarges it, so the scale goes in `foe-art.json`. Claude's reading: the layout is ready for the other 17 types (about $0.25 on Batch) once the designer approves it, but it does not by itself make the figures larger in pixels than the first layout, which the designer named as the goal ("we want LARGER frames for most").

## Next

- The designer's read of the gallery (`page/`). If approved: the other 17 types on the same path, then wire the game (`look.ts`: the victory frame, the wide corpse, `scale` from `foe-art.json`).
- If larger figures are the goal: a box standing for less than 2.2 m (the line cap lower), at the price of more types scaled up in the game.
