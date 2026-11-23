---
id: E-0393
title: Enemy sprite sheets third layout: narrow corpse pile, battle cry, kneeling injured base
date: 2026-11-23
status: done
type: lab
question: Does the third foe sheet layout (four narrow cells on top; a kneeling injured base; a narrow corpse pile that reads dead; a battle cry) draw cleanly on the five sample types, with the injured base matching base-1 for the debuff alternation?
verdict: "The third layout draws on all five types on Batch ($0.072): ten boxes on every sheet, magenta kept, the kneeling base lowered in base-1's spot; the corpse reads dead for the skeleton and the slime but still asleep for the orc and the drake (Claude's read), and the corpses fill their box's width"
decisions: [D-1103]
commit: e1c38f6e1
---

## Question

The designer (D-1103 point 174), on E-0391's gallery, verbatim: "(1) making corpse two wide is detrimental. having it one cell wide is better. (2) victory is actually \"battle cry\", fix it. (3) corpse should feel like corpse, some look like theyre just sleeping. (4) ok do this: | base-1, base-2, hurt/attacked, warcry | kneeling / base injured, attack windup, attack (2 col) | corpse pile, cast windup, cast (2 col) | -- we can use the base-1 alternating with injured pose for representing having debuffs etc"

So: do the five sample types draw the third layout with all ten boxes in place, the corpse in one narrow cell reading as dead (E-0391's bear and drake looked asleep), a battle cry in place of the victory, and a kneeling injured base at base-1's size and spot (it alternates with base-1 for a debuffed unit)? A lost box, a sleeping corpse or an injured base that jumps against base-1 would send the wording back before the other 17 types.

## Setup

- **The sheet** (1280 × 1024): three rows of 341 px (the mercs' rows) of four 320 px units. Row 1: base-1 (idle A), base-2 (idle B), damaged, battle cry, four narrow boxes. Row 2: injured (kneeling), attack wind-up, attack (wide). Row 3: defeated (the corpse pile, narrow), cast wind-up, cast (wide). The wide boxes stay last in their rows. Base-1 and the injured base share the first column, so they sit in the same spot.
- `make-template.py`: E-0391's template (E-0211's margins: 330 px for 220 cm; drawn full size, shrunk to 640 × 512) on the new grid; the yellow head line at min(height_cm, 200) in every narrow box.
- `foe-prompt.mjs`: E-0391's prompt with the layout, the row lines and FRAMES rewritten ("Idle A and B, idle A and the injured stance, ..." are animation frames: same figure, size and spot). The injured box adds "hurt but still fighting, the same size and spot as idle A, only lower". The corpse box: "limp and lifeless where the figure stood, in the middle of its box and no wider than the figure standing, like a fallen enemy in Darkest Dungeon" (E-0388's narrow corpse wording, the "dead" part said first). The rest (MINI with the head-share number, NO_TEXT, LAYERS, the adult and monster rules, the hurt lines, the 2 m line for taller figures) is unchanged. Prompts are 973-1,164 words (`node run.mjs prompts <id>`).
- `specs.json`: the five E-0391 specs, `victory` dropped and three poses written by Claude under E-0206 `pose-writer-rules.md` (15-30 words, the feet named, the weapon placed, raised things at head height in a narrow box; the rules say nothing on corpses, and a rest or lowered pose "fits one cell: a compact shape about as wide as the merc standing ... Lying flat does not"): `cry` (a roar or shout, chest out, the weapon, fists or paws raised to head height), `kneel` (down on one knee or sagging on the haunches, the weapon still held, the head toward the right) and `corpse` (a twisted, limp heap with the head lolled and the eyes shut tight or blank; the skeleton a pile of bones under its helmet; the slime a spilled, deflated puddle with its helmet on top).
- Heights and the game scale as E-0391: orc 205 cm (x1.025), grizzly 240 (x1.2), skeleton 180, slime 130, drake 270 (x1.35); the line at min(height_cm, 200).
- `contact.py`: `samples/contact-5.jpg`, `samples/compare-<type>.jpg` and `compare-all.jpg` (E-0391's sheet | this one), `samples/lineup.jpg` (per type the cut idle, kneel and corpse frames at the game's scale, the tall ones enlarged by their recorded scale).
- `page/src.html` → `python3 page/build.py` → `page/index.html` (gitignored; 2.7 MB, light and dark): the gallery, not published here.
- The cut: `v5/scripts/cut-foe-sheets.py set3 --exp E-0393 --out <this folder>/samples/frames --report samples/frames/report.json` (from v5/), not into v5/public.
- `run.mjs`: E-0391's runner unchanged: one images/edits call a type, the template and `style-ref.png` as the input images; gpt-image-2.5-sunburst, medium, 1280 × 1024, Batch API (run `set3`). No direct trial, no re-rolls, no per-sheet review, no dollar cap; `cost.json` logs every call.

## Result

**The batch (run `set3`, 5 sheet edits, 5.9 min, $0.0724, about $0.014 a sheet; `cost.json`).** All five came back. Contact sheet `samples/contact-5.jpg`; E-0391 against E-0393 `samples/compare-*.jpg`; base-1, kneel and corpse at the game's scale `samples/lineup.jpg`.

**Measured (`samples/frames/report.json`; sheet px, 1.5 px a cm; "top vs line" is the topmost drawn pixel against the drawn head line, + under, − over, horns, plumes and spikes included).**

| Type | Boxes | Background (worst rim keyed) | Head line drawn / template | Base-1 top vs line | Other standing tops | Corpse w × h (base-1 w × h) | Kneel against base-1 (top, height share, feet x, body-centre x) |
|---|---|---|---|---|---|---|---|
| Greenskins, 205 cm (x1.025) | 10 / 10 | magenta (78%) | 29 / 29.5 | +20 | base-2 +19, cry −29, wind-up −29 (axe), cast wind-up −13 | 278 × 195 (271 × 312) | +44, 72%, −40, +17 |
| Beasts, 240 cm (x1.2) | 10 / 10 | magenta (82%) | 27 / 26.5 | +22 | base-2 +15, cry +11, wind-up +13, cast wind-up −16 | 310 × 181 (249 × 281) | +45, 81%, −11, −5 |
| Skeletons, 180 cm | 10 / 10 | magenta (82%) | 56 / 56.1 | +12 (plume included) | base-2 +11, cry −46, wind-up −47, cast wind-up −47 (raised sword) | 292 × 144 (214 × 262) | +34, 86%, −34, +18 |
| Slimes, 130 cm | 10 / 10 | magenta (77%) | 131 / 129.2 | −10 (helmet spike) | base-2 −23, cry −58 (arms), wind-up +12, cast wind-up −69 | 282 × 146 (258 × 207) | +23, 89%, +4, +5 |
| Dragons, 270 cm (x1.35) | 10 / 10 | magenta (69%, the cry's fire) | 27 / 26.3 | +19 | base-2 +19, cry −12, wind-up +7, cast wind-up −10 | 309 × 168 (271 × 282) | +65, 72%, +21, −1 |

No cut frame touches its canvas edge. The cutter found the layout by the first row's four narrow boxes on all five.

**Seen in passing (Claude's reading; no re-rolls).**
- **Corpses:** the skeleton (a pile of bones under the helmet, the skull on its side) and the slime (a deflated puddle, the helmet tipped on top) read as dead. The bear, flat on its belly with its tongue out and eyes shut, is close. The orc, sitting slumped forward with his head bowed, and the drake, curled with its head down and eyes shut, still read as asleep. "Limp and lifeless" and "twisted heap" in the words did not override the model's curled resting pose for those two.
- **Corpse width:** all five fill their box (278-310 of about 314 px), 1.03-1.36 × base-1's width, against the prompt's "no wider than the figure standing".
- **Kneel:** all five lower in place and keep their weapon or claws (the orc on one knee leaning on the axe, the bear sat back on its haunches, the skeleton on one knee behind its shield, the slime sagged, the drake crouched low). The body's centre stays within 18 px (12 cm) of base-1's; the feet move 4-40 px as a knee drops. The cutter centres each frame on its body (the 25-85% height band), so base-1 and kneel line up on the game canvas regardless.
- **Battle cry:** fits one cell on all five; raised axes, swords and arms go up to 58 px over the line (the slime's arms), the bear stays under it, the drake roars fire.
- **Base-1 sits lower than in E-0391:** heads 12-22 px (8-15 cm) under the line where E-0391's bear and drake were on it (0 and +1 px); base-1 is 281 px tall for the bear against 298. With four boxes in the top row the figures came out a little smaller.

**The cutter (`v5/scripts/cut-foe-sheets.py`).** Layouts are now keyed by experiment: each lists its rows as (box count, last box wide); for a sheet with three rows it tries E-0393 (row 1: four boxes of about one width) before E-0391 (row 1: two narrow and a wide). E-0393's frames: idle, idle-b, hurt, cry, kneel, windup, attack, corpse, cast-windup, cast (the corpse narrow, placed on its body like the other narrow frames). The report adds each frame's figure size and feet x, and for kneel its top, height share, feet x and body-centre x against idle. Back-compatible: the new cutter writes E-0388's six-type cut (54 frames) and E-0391's five-type cut (50 frames) pixel for pixel as before. The >2 m scale stays in `foe-art.json` (`samples/frames/foe-art.json`: greenskins 1.025, beasts 1.2, dragons 1.35).

## Verdict

The third layout works mechanically: ten boxes on every sheet, magenta kept, the head lines where the template put them, the battle cry in one cell, and the kneeling base lowered in base-1's spot so it can alternate with it. The corpse does not yet read as dead on every type (Claude's read: skeleton and slime yes, bear nearly, orc and drake asleep), and the narrow corpses fill their box's width. Before the other 17 types, the corpse wording needs a cue the model draws as dead, which the words "limp, lifeless, twisted" did not give on big curled bodies.

## Next

- The designer's read of the gallery (`page/`), above all the corpses.
- A corpse cue that cannot read as sleep (Claude's ideas, untested: cartoon X or spiral eyes on every corpse; lying on the back, limbs up or splayed; the weapon fallen out of a limp open hand), then the other 17 types on Batch (about $0.25) and the game wiring (cry, kneel, corpse, scale).
