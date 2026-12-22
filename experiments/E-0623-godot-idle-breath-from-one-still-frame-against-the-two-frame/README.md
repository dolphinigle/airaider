---
id: E-0623
title: Godot idle breath from one still frame against the two-frame swap
date: 2026-12-22
status: done
type: lab                 # sim | playtest | lab | judge | research
question: Can Godot make a unit breathe well enough from idle A alone, so that the v6 sheet no longer needs a drawn idle B?
verdict: "Yes: one still frame and a breathing shader in Godot; the designer calls it amazing. v6 drops idle B and gives its cell to sad"
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The v6 sprite sheet has no free cell for a "sad" pose. If one still idle frame, moved by Godot, looks alive enough, the drawn second idle frame (idle B) can go. The designer judges by eye, from three versions side by side; what would keep idle B is the one-picture versions looking dead, rubbery or worse than today's swap. Follows FT-091 options 1 and 2 (no finding speaks for or against it yet).

## Setup

Five idle A sprites from `v5/public/img/units` (`units.json`), rendered by Godot 4.5.1 .NET (E-0438's toolchain; a GDScript project, Compatibility renderer, Movie Maker at 60 fps, on a virtual display): a slim rogue with a braid (northerner-woman/roguery), a very heavy orc with a mace on the ground (orc-man/intimidation), long hair and a veil with a staff on the ground (elf-woman/holy), a planted polearm (easterner-man/polearm), a furry wolf with a tail (wolfkin-man/survival).

- **A, today:** idle A and idle B, 520 ms each.
- **B, simple stretch:** the whole sprite from the ground point, at the top of the breath 1.8% taller and 0.6% narrower.
- **C, breathing** (`godot/breath.gdshader`): the still warped in its own pixels (figures about 430 tall). Nothing moves below the knees (45% of the way from belt to ground). Neck, shoulders and head rise 7 px (orc 8.5), the chest widens 3 to 3.5 px a side (orc 5), the upper body drifts 1.5 px each way 0.30 of a breath late, the head turns whole about the neck by 0.5 degrees each way (orc 0.4) 0.42 late, hair, cape and tail swing 2.5 to 4.5 px at their free end, later still. A weapon on the ground is pinned; a small thing in the hand moves whole with it.
- A breath takes 3.15 s (slim, wolf), 3.6 s (elf, polearm) or 4.2 s (orc), in a little faster than out; phases differ in the line-up. At the game's 200 px height every distance is a bit under half.
- Neck, chest, belt and ground come from each sprite's existing `.fx.json` read. The loose parts, the pinned weapon lines and the held things were set by hand per unit in `units.json` (from a Haiku grid read): every unit would need them.

Run, one at a time: `OUT=<scratch dir> PY=<python with cv2> ./all.sh 322 && OUT=... ./encode.sh units`; `OUT=... FRAMES=1522 ./run.sh line large && OUT=... ./encode.sh large` (and `game`). Start Godot only through `run.sh`: it sets the .NET runtime and hides the real desktop. The page is `page/index.html`; its clips stay out of git (made again by the lines above) and are on the artifact [Idle from one picture](https://claude.ai/artifact/WozVTF62VNkFxAhvCRh9mH). The clips were encoded at crf 17, the slim rogue's A and B at crf 13 (`encode.sh` now says 13).

## Result

Measured on the rendered frames (`measure.py`, sprite pixels), awaiting the designer's eye:

| | A today | B stretch | C breathing |
|---|---|---|---|
| Boots | jump up to 9 px between the two drawings (polearm 1 to 3) | slide and scale a little | still |
| Weapon on the ground | redrawn each swap | stretches with the body | still, 0 px changed |
| Head | jumps 0.3 to 8 px, face redrawn | rises about 6 to 7 px, scaled | rises 7 to 8.4 px, drifts about 4 px, keeps its shape |
| Sharpness of the lines against the still | same | 84 to 100% through a breath | 81 to 102% through a breath |
| Loop | exact | exact | exact |

Haiku on enlarged frames of C: no distorted face, no bent weapon, no doubled or torn outline; the outline is slightly softer than the drawing on four of the five units.

## Verdict

The designer, 2026-12-23, on version C: "the breathing one is amazing. ok godot can do it then, pls record that." v6 needs no drawn idle B; its cell becomes sad (D-1103 point 2054).

**Second round, how fast and how big** (the designer: "can you try making the animation either faster or larger movement?"): `./run.sh try SPEED MOVE` and `./encode.sh try` made the five line-ups 1 / 1, 1.5 / 1, 1 / 1.7, 1.5 / 1.7, 1.8 / 2.2 (speed / movement). The designer: ""bigger" is generaly the best." So **speed 1, movement 1.7** (D-1103 point 2058); `units.json` keeps the first round's numbers, multiply them by 1.7.

**Still to do for all sprites:** the loose parts, planted weapon and held thing were set by hand on these five. Add them to the Haiku read that every sheet already gets (`tools/fx-read.py`, about $0.007 a set) and try it on about twenty sprites before trusting it.
