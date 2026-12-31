---
id: E-0783
title: The interface's own pieces for v6's Kit: one drawn button for every state, then tabs, field, switch, scroll bar and paper
date: 2026-12-31
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Which pieces must be drawn for the first part of the Kit, and does one black-and-white button serve every state and colour?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Which pieces does the first part of v6's Kit need ([v6-screens.md](../../docs/design/v6-screens.md) section 3 "First"; v6-todo C37), and is one drawing of a button enough for every state and colour? The rules behind it: one set of buttons in every menu, none black, one paper colour (D-1103 point 3713); black and white, the colour put behind by the game (4191); cream paper, a carved brown edge, a woodcut icon (3698); one piece shown to the designer before the rest (4134).

## The list *(Claude's)*

| Piece of the Kit | Drawn on | How it is used |
|---|---|---|
| **Button:** long, short, round | sheet `buttons` | corners stay, the sides between them stretch. Every state is the same drawing: at rest cream; under the pointer lighter, its line warmer, a little up; pressed darker, a little down; not possible in the paper's own colour with a pale line. The deed green, what is lost for good red, with cream words |
| **Tab; field to write in; switch and its knob; scroll bar and its handle** | sheet `parts` | the same way. A closed tab is darker than the sheet, the open one has its colour; the switch is green when on; the knob also serves the sliders of Options |
| **Marks:** cross, arrow, plus, minus, tick, up and down (sort), funnel, magnifying glass | sheet `marks` | one ink, on round buttons and bars; the arrow is mirrored for "on" |
| Paper | not drawn | one even colour (point 2439), so code; the woodcuts on it are there already |
| Working (the hourglass) | not drawn | E-0670 has one ("Time / Grace weeks"); the game turns it |
| All other signs on buttons | not drawn | E-0670 `where.json`, "Buttons / ..." and "Menus and layers / ..." |
| Wooden board, strips of the dialog, page and popup | not drawn | they are there: v6-screens.md section 3 |

**Size:** 1536 x 1024, three to eight pieces on a sheet: a button is about 240 px high on it and 104 on a 4K screen. The tool's own size for a landscape; a smaller one does not exist.

## Setup

`prompts/<sheet>.txt`, drawn by `./draw.sh <sheet>` on the Codex subscription, one call a sheet, no reference picture. `python3 cut.py buttons button-long button-short button-round` cuts the pieces out (lossless WebP with exact alpha, `raw/cut`, with the width of the corners in `pieces.json`); `python3 show.py` puts the states together as the game will, in `raw/show/buttons.png`.

## Result

## Verdict

## Next

1. The designer's word on the buttons.
2. Then `./draw.sh parts` and `./draw.sh marks`; cut: `cut.py parts tab field switch knob scroll-bar scroll-handle`, `cut.py marks cross arrow plus minus tick sort funnel glass`.
3. The accepted pieces go into `v6/apps/game/kit/` as ordinary files of the project, lossless (v6-media.md section 1), with `pieces.json`; the PNG originals to the archive (`/cleanup`).
