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

**`buttons`, 1 January 2027, 01:21, at the first call** (about two minutes, no refusal, 1536 x 1024): pure black and white, three separate frames, plain sides, nothing inside. Cut: long 1471 x 376, short 738 x 342, round 458 x 455. In every state with words and icons: `raw/show/buttons.png`. A fresh look (Haiku) found every word whole and centred, no seam, fringe or blur, long and short one family. Its faults:

- "Not possible" was too faint to read: its line and words are darker now (`show.py`).
- The leaves in the corners are small blobs at 52 px on a 1080-high screen. Left for the designer.
- The round one has no leaves, as asked, and so looks like a cousin of the others. Left for the designer.
- On the round one "at rest" and "under the pointer" are hard to tell apart: *Claude's:* the Kit moves it as well (1 px up, 2 down when pressed).

**It was drawn after the designer had said at 01:05, to folder 2, that nothing is drawn on Codex until its reset (point 4244);** this folder had not read that yet. `parts` and `marks` were begun at 01:25 and stopped at once when it had; nothing came of them.

## Verdict

One black and white drawing serves every state, colour and length. The rest waits for the reset.

## Next

1. The designer looks at the button later (point 4247). A page to try it: `python3 page.py` makes `raw/page/`, to be published; move over, press, type a word.
2. **From 6 January, 11:09, when the designer says Codex has reset:** `./draw.sh parts` and `./draw.sh marks`; cut: `cut.py parts tab field switch knob scroll-bar scroll-handle`, `cut.py marks cross arrow plus minus tick sort funnel glass`.
3. The button is in `v6/apps/game/kit/` already; the others follow into `v6/apps/game/kit/` as ordinary files of the project, lossless (v6-media.md section 1), with `pieces.json`; the PNG originals to the archive (`/cleanup`).
