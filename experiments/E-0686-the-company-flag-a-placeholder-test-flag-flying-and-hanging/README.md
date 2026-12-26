---
id: E-0686
title: The company flag: a placeholder test flag, flying and hanging
date: 2026-12-26
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one drawn emblem give every form of the company's flag, moving, so that a test flag can be put on things now?
verdict: Yes. One picture and flag.py make a waving flag, a hanging banner, stills and flat cloths; they fly on the fort's page.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer asked for a placeholder flag to put on things (D-1103 point 2822, FT-143). The real flag will be the player's, so the way it is made matters more than this one: a new flag should cost one small picture.

## Setup

- `prompts/emblem.txt`, drawn once on Codex by `draw.sh emblem` (49 s, 1536 x 1024; the smallest size it gives for this).
- `python3 flag.py test raw/pics/emblem.png b3272f f2dca6 /mnt/work/airaider/assets/v6/flag` (33 s): cuts the emblem out, lays it on the cloth, bends the cloth in 12 frames.

## Result

- Haiku: both read as cloth, whole, the boot clear and well placed, no break between frames.
- On the fort (E-0674): the flags sit on their poles and rods, in proportion, toe to the right. No errors on the page.

## Verdict

Kept as the test flag. The rules are in [flag-art.md](../../docs/design/flag-art.md).

## Next

The real flag's design is the designer's (FT-143). In Godot the same bend can be a shader on the flat cloth instead of 12 frames.
