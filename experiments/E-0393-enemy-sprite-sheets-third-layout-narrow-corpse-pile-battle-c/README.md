---
id: E-0393
title: Enemy sprite sheets third layout: narrow corpse pile, battle cry, kneeling injured base
date: 2026-11-23
status: running
type: lab
question: Does the third foe sheet layout (four narrow cells on top; a kneeling injured base; a narrow corpse pile that reads dead; a battle cry) draw cleanly on the five sample types, with the injured base matching base-1 for the debuff alternation?
verdict:
decisions: [D-1103]
commit:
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
- `run.mjs`: E-0391's runner unchanged: one images/edits call a type, the template and `style-ref.png` as the input images; gpt-image-2.5-sunburst, medium, 1280 × 1024, Batch API (run `set3`). No direct trial, no re-rolls, no per-sheet review, no dollar cap; `cost.json` logs every call.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
