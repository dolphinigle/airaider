---
id: E-0620
title: "Splash and faces for the elf women, mercs and thralls: the pilot on women"
date: 2026-12-22
status: planned           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do the merc and thrall splash methods hold for women, on the elf women (199 mercs, 105 thralls in the table)?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The first women written with the agreed splash method. (Opened for the wolfkin women, hence the folder's name; the designer chose the elf women, D-1103 point 2010.) Not started: the designer gives the word after a compaction.

## Setup (the plan)

1. Mercs: E-0614 `write.py` (T = 'elf-woman', 9 batches, 3 at once, each told the plans on disk), its text reads, about ten drawn at random. Thralls: E-0619 `write.py` with the thrall-life brief (T = 'elf-woman', 5 batches), read against the elf women's own mercs too, about ten drawn.
2. Change for women in both scripts: "wolfkin men" in the briefs and reads; the faces line for a human-skinned race (long ears, eyes, brows, mouth, no muzzle or fangs); the word check adds girl, lass, school, student, doll, tiny, petite; every garment that covers her is named; no bulge filter (women have none).
3. Faces on magenta through E-0564 `lean()`, `facekey.py`, `frame.py`, `alpha.py`, drawn with `demo.sh`'s steps, five at a time.
4. The page: E-0564 `build_armour.py` and `armour-template.html`, new first tabs.
