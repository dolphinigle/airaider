---
id: E-0614
title: Splash and faces for the 201 wolfkin men mercs, the pilot table
date: 2026-12-22
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does the agreed merc splash method (E-0613) hold over a whole table of 201, with no two pictures alike and the mix kept?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The method was agreed on 16 looks (D-1103 point 1975). A whole table is where repeats, drifting shares and tired places would show. If they do, the brief changes before any other table is written; no other table starts before the designer's look.

## Setup

1. `write.py batch N`: 9 batches of 22 or 23 mercs with mixed jobs (code only sorts them), Opus low, E-0613's brief word for word plus: the table they belong to, big movements shared between fighters and workers, and a `shape` tag so code can count body shapes. Batch 1 first and read; then 2 to 5 at once, then 6 to 9 at once, each told every plan and place already on disk. -> `batches/`
2. `write.py count`: the mix, low poses, eyes, shapes, sentence length, repeated plans and places.
3. `write.py alike`: one Opus low reader compares all pose texts -> `alike.json`; `write.py redo` rewrites only those.
4. `sample.py`: 16 at random, half fighters and half workers, in the mix's shares, no job twice; the draw held no blade or polearm fighter, so four more at random from those jobs. Looks drawn before and the 51 large-bulge men are left out -> `sample.json`; `write.py prompts`, `draw.sh`: Codex subscription, one try each, no vision read (point 1954).

Page: the "Wolfkin splash" tab of claude.ai/artifact/EJSAbCG9azD3oMp97vBnQM (E-0564 `build_armour.py`), with every written line under the pictures.

## Result

**The words.** 201 of 201 written, nine calls of 83 to 104 seconds.

| | Movement | Attitude | Quiet |
|---|---|---|---|
| All 201 | 104 (52%) | 79 (39%) | 18 (9%) |
| Fighters, 113 | 64 | 41 | 8 |
| Workers, 88 | 40 | 38 | 10 |

54 in a low pose (27%), 191 facing the viewer (95%), no body shape over 11%, pose sentences 20 to 28 words, no plan, place or pose twice.

**Lookalikes.** The first read named 19 of 201; six pictures were one group, a long hammer crashing down with pieces flying (each batch wrote its own, and batches written at the same time cannot see each other). Rewritten; the second read named 3 more, rewritten too (`alike-1.json`, `alike-2.json`). No third read. Overhead swings fell from 8 to 4.

**By hand:** four places said "tiled", which reads as modern; reworded.
