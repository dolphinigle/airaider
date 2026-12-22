---
id: E-0619
title: "Splash and faces for the 105 wolfkin men thralls, the first thrall table"
date: 2026-12-22
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does the merc splash method, with the thrall brief loosened to full freedom, give a whole thrall table of varied, likeable pictures?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 2003: the pilot (E-0618) is fine, the disposition need not be provable from the picture, and the writer's freedom is best. This writes the first whole thrall table that way. If many pictures repeat one another, or the ten drawn disappoint, the brief changes before the other tables.

## Setup

1. `write.py`: E-0614's method with E-0618's thrall brief. "The disposition leads" is gone: the writer (Opus low) is told the disposition as one part of the person and chooses pose and kind freely, no mix given. Five batches of 21, jobs spread over the batches; 1 to 3 at once, then 4 and 5, each told every plan on disk. -> `batches/`
2. Checks on the text only: `count` (code), then `alike` (four Opus low reads: poses against each other, poses against the 201 mercs of E-0614, face sets, and whether restraints, clothes and hands allow the pose). What they name is rewritten through `notes.json` and `redo`, and read again. -> `alike-N.json`
3. Ten drawn at random (`sample.py`), E-0564 `lean()`, the Codex subscription, one try each. The 28 large-bulge men are written, not drawn here.
