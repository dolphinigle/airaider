---
id: E-0790
title: The small pieces of the fort's and the quest board's screens: plates, discs, banners, marks, the notice, drawn once for folders 1 and 5
date: 2027-01-01
status: done
type: lab
question: Can the small ornaments that folders 1 and 5 still draw with code come as a few sheets, in the hand of E-0783's buttons, each piece drawn once for both?
verdict: "35 pieces on seven sheets, one call each but the notice (two); readable at the game's sizes, no seam"
decisions: [D-1103]
commit:
---

## Question

D-1103 point 4337: no ornament is drawn by code. What is needed: E-0785 `PIECES.md` (folder 1, 17 rows) and E-0783 `PIECES.md` (folder 5, 28 rows). Drawn once for both.

## Setup

Codex subscription, `prompts/`, `draw.sh`. Black and white (`frames`, `rounds`, `signs`, `notice`, `more`): no reference, the style words of E-0783; `cut.py` uses E-0783's cutter and gives the same `pieces.json` as `Kit/drawn`. Coloured (`colour`, `colour2`): transparent, two accepted screens attached for the look only; `cut_colour.py`. `look.py`: Haiku beside each order; `show.py`: the pieces at the screen's size in the game's colours.

## Result: what serves what

In `raw/cut` (black and white, `pieces.json`) and `raw/colour`. F1 = folder 1's row, F5 = folder 5's.

| Piece | For |
|---|---|
| `plate` | F5 1 dark plate (ground dark, lines gilt), the squad's seats |
| `plate-nailed` | F1 4 skull plate and the name on a notice; F5 18 pill |
| `card` | F5 8 a good, 15 note, 16 place that is there, 22 row, 23 toggle plate; F1 10 who rose |
| `card-stitched` | F5 9 still to come, 16 empty place |
| `card-cord` | F1 5 prize card |
| `notice` | F1 1: only the rim, its inside is see-through; the sheet lies under it |
| `round` | F5 2 layer button; 3 its ring of light = a plain glow by code behind it |
| `disc` | F5 6 level disc, F1 the report's discs, F5 17 the tile's small disc |
| `disc-toothed` | F5 7 count disc |
| `tier-banner`, `hourglass-plate` | F5 4, 12. The plate is 1.9 times as wide as high: 42 x 22, not 33 x 23 |
| `out`, `short`, `up`, `down`, `then`, `done`, `chevron-up`, `chevron-down` | F5 10, 11, 13, 14, 26, 28 (signs, ink alone) |
| `bubble`, `bubble-tail` | F5 27: the tail is open above, laid over the bubble's line |
| `place-ring`, `seat-card`, `tile-cover` | F5 20, 19, 17; the free seat = `seat-card` with the Kit's `plus` |
| colour: `pin`, `wax-red`, `wax-pale`, `nail` | F1 2, 3; F5 5 tier seal (pale: dye it); `nail` is spare |
| colour: `gauge`, `needle`, `map-fort`, `map-pin` | F1 6, 8 |
| colour: `flagpole`, `link-front`, `link-side` | F5 25, 24 |

Not drawn: F5 21 (the Kit's `tab`), F1 7 (a glow, code), F1 9 (a dash, code).

Haiku's faults, left: straight sides wobble a little (the woodcut's own way); the map's fort is busy at 52; `nail` looks like stone. Stretched far, the stitches of `card-stitched` and the notches of `notice` get long: repeat the middle instead of stretching it where a side is more than twice its drawn length.

2 January 2027: one sign more, `bin` (throw away; the Market's basket), on a sheet of its own; the first, with hoops and a tilted lid, was too fine for 30 pixels.

2 January 2027, for the goals: the sign `flag` (the player's list) and the coloured `garland` over "goal done", white ground, cut to `v6/apps/game/Kit/printed`. Both whole and clean (Haiku).

2 January 2027, for a person's own page (`person.txt`, its accepted picture attached): `ruler` (a carved bar, its field empty: the game inks it) and `page-line` in colour, `row-frame` in black and white with its inside open. One call, whole and alike on both sides (Haiku).

## Next

Folders 1 and 5 put them in after build 0.6.3.
