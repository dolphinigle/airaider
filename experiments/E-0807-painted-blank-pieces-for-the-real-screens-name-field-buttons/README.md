---
id: E-0807
title: Painted blank pieces for the real screens: name field, buttons, picked card, frames, dye pot, arrow, slider, pennants
date: 2027-01-02
status: running
type: lab
question: Can the blank pieces folder 1 ordered come from Codex in the hand of the concept pictures, and stretch without a seam?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 4488; the order of folder 1: `airaider-data/v6-real-screens-pieces/ORDER.md`, eight rows. One sheet first, shown to the designer, then the rest.

## Setup

Codex subscription, `draw.sh`, `prompts/`; the concept pictures `start-2-roll` and `start-6-flag` attached for the look. `cut.py <sheet>` cuts to `raw/cut` and shows the pieces at the game's sizes as three-slices (ends 14% of the length, middle stretched).

## Result

Sheet `buttons` (rows 1 and 2), first try: `name-field` 1501 x 208, `button` 1109 x 201, `button-main` 1292 x 267. Haiku: whole, level, plain middles. Page with words: source `airaider-data/real-screens-pieces-page`.

## State on 2 January, 19:50

The building tree page and the new-company screens are accepted or handed over: `mock/`, the order `airaider-data/v6-new-company-pieces/ORDER.md` (4587, 4619).

## Next

After the designer's look: rows 3 to 8, then the assets and folder 1.
