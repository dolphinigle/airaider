---
id: E-0789
title: "The quest screen's own pieces for v6: badges, ribbons, cloth, frames, the clash, the red moon and the fog's faces, drawn in one hand"
date: 2027-01-01
status: done
type: lab
question: Which ornaments of the quest screen has the game drawn by code, and can one set from Codex replace them all?
verdict: "28 pieces on five sheets, one call each, one family; in assets v6/quest-ui with pieces.json"
decisions: [D-1103]
commit:
---

## Question

The designer, 1 January 2027 (D-1103 point 4337): "the dread moon / blood moon thing looks like ascii art. pls ask to avoid ascii arts to /1/ and use codex for ui elements instead for polish. have the ui style correct and consistent. for example the circles at top left too". The cloth with its rod, the round signs, frames and ribbons of the quest screen were circles and polygons drawn by code.

## Setup

Five sheets of 1536 x 1024, transparent, on the Codex subscription, one call each, the accepted `midquest-*` pictures attached for the look only (`prompts/`, `draw.sh`). `cut.py` takes the pieces out and writes `pieces.json`; `look.py`: Haiku beside the order.

## Result

All 28 there at the first call, one family, no letters. Cloth and tab are pale grey, for the game to dye. Haiku's faults, all left: the small ribbon's and the brush stroke's middle are a little shaded, the slip has creases, the two coins' faces are worn, the moon's rim is dark and not bright, `ring-gauge` has a second thin ring inside its groove. In the game: `assets/v6/quest-ui/<name>.webp`, `pieces.json` with size, usual width on a page of 1920 (`drawn`) and the margins that don't stretch (`stretch`: left, top, right, bottom, in pixels of the picture, worked out from the height, not measured: whoever uses one looks at its ends).

## Next

Folder 3 puts them in, with the next film. Folder 1 sends one list of what the other screens need; it is drawn the same way.
