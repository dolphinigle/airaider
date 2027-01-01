---
id: E-0783
title: The interface's own pieces for v6's Kit: one drawn button for every state, then tabs, field, switch, scroll bar and paper
date: 2026-12-31
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Which pieces must be drawn for the first part of the Kit, and does one black-and-white button serve every state and colour?
verdict: "Three sheets and a board, 19 pieces, all in v6/apps/game/Kit/drawn; one black and white drawing serves every state and length"  # one line, filled in when done: the answer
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

`prompts/<sheet>.txt`, drawn by `./draw.sh <sheet>` on the Codex subscription, one call a sheet, no reference picture. `python3 cut.py` cuts the pieces out (lossless WebP with exact alpha, `raw/cut`, with the width of the corners in `pieces.json`); `python3 show.py` puts the states together as the game will, in `raw/show/buttons.png`.

## Result

**`buttons`, 1 January 2027, 01:21, at the first call** (about two minutes, no refusal, 1536 x 1024): pure black and white, three separate frames, plain sides, nothing inside. Cut: long 1471 x 376, short 738 x 342, round 458 x 455. In every state with words and icons: `raw/show/buttons.png`. A fresh look (Haiku) found every word whole and centred, no seam, fringe or blur, long and short one family. Its faults:

- "Not possible" was too faint to read: its line and words are darker now (`show.py`).
- The leaves in the corners are small blobs at 52 px on a 1080-high screen. Left for the designer.
- The round one has no leaves, as asked, and so looks like a cousin of the others. Left for the designer.
- On the round one "at rest" and "under the pointer" are hard to tell apart: *Claude's:* the Kit moves it as well (1 px up, 2 down when pressed).

**It was drawn after the designer had said at 01:05, to folder 2, that nothing is drawn on Codex until its reset (point 4244);** this folder had not read that yet. `parts` and `marks` were begun at 01:25 and stopped at once when it had.

**`parts` and `marks`, 01:28,** after the designer's word "you can draw on codex until it refuses" (point 4249): 38 seconds each, at the first call, nothing refused. A fresh look (Haiku): all there, one hand, no stray marks; the lens and the funnel are hollow, as such signs are. The tab's legs end unevenly: `cut.py` trims them. The three cuts of the scroll handle are a piece of their own (`scroll-grip`), so the handle can be any length. Put together: `raw/show/parts.png` (`show_parts.py`).

## Verdict

One black and white drawing serves every state, colour and length. All 18 pieces are in the game's `Kit/drawn`.

**The wooden board, 01:41:** the accepted board of E-0669 has "Next Week" painted into it, and words are live text. One call with that picture attached, 45 seconds: the same board, empty (`prompts/board.txt`, `cut_board.py`). A fresh look (Haiku): no letters, no leftover, both branches whole.

**A prettier sign for End Week, 1 January 2027 (point 4152: "it should be prettier"):** one call, 76 seconds, with the plain board attached (`prompts/end-week.txt`): the same red field, a golden wolf's head with laurel at each end, a sun above, a leaf below, two iron rings to hang from. `cut_board.py end-week` cuts it out, also inside the rings. It takes the plain board's place in the Kit. *The wolf is Claude's; the designer hasn't seen it yet.*

**`bar`, the top bar's twelve things and its paper, 1 January:** one call. The first version had been cut out of E-0673's concept picture, against point 4191; so they were drawn for the game, with that picture attached for the look only. A fresh look (Haiku): all twelve whole, in order, no letters, the shield empty. `python3 cut_fort.py` puts them into `v6/apps/game/Kit/printed`, together with the nine empty unit cards, which are pieces of their own already (E-0669).

**`people`, the papers of the three kinds of people, 1 January:** one call, no refusal (`prompts/people.txt`, the look of `screens/roster-cards` and `captives-cards`): a merc's form, a thrall's work card, a captive's writ, a paper clip, a wax seal, a blue ring, a red square. A fresh look (Haiku): all seven whole and apart, plain inside, no letters. `python3 cut_people.py` puts them into `Kit/printed`.

**`tree` and `built`, the woodcuts of two pages, 1 January:** one call each, 79 seconds for the tree, no refusal. `tree`: seven for the blank places of the building tree (point 2808), each fitted to a gap that was measured; the Jobs screen uses six of them at the blank ends of its rows. `built`: the company that celebrates, left and right of a new building's picture, adults all; one pair for every building. Drawn on pure white: the game multiplies them with its paper (`Kit/Pieces/Woodcut`), so they need no cutting out. `python3 cut_print.py tree|built` puts them into `Kit/printed`. A fresh look (Haiku): all nine whole, no letters, no box round them on the page.

**The tree's woodcuts anew, 2 January 2027 (point 4438: the big colour woodcuts of the painting fill the paper again):** three calls on Codex, 128, 119 and 72 seconds, none refused, in `airaider-data/folder-5-tree/`. First the whole page from a plan of the game's own places (`tree_plan.py`, `prompts/tree-ground-1.txt`) with the accepted painting for the look: beautiful, but 34% of what had to stay bare was printed on. Then again with those places covered in grey (`tree-ground-2.txt`): 20%. Last, the same woodcuts as single pieces in the proportions of the gaps (`tree-pieces-1.txt`): whole and clean. `cut_tree.py` cuts them and measures every place of `TreePlan.cs`: at most 0.3% of a piece lies over a sign, a name or a line. **Learnt: a backdrop around a fixed layout is drawn as single pieces to measured proportions, never as one page.** The seven of 1 January are out.

## Next

1. The designer looks later (point 4247): `python3 page.py` makes a page to try the button.
2. The PNG originals (`raw/pics`) to the archive with the next `/cleanup`.
3. Another piece: a prompt beside the others, its names in `SHEETS` of `cut.py`, then `draw.sh`, `cut.py`, and the files into `v6/apps/game/Kit/drawn/`.
