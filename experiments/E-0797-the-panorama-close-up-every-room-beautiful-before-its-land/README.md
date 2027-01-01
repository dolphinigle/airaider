---
id: E-0797
title: The panorama close up, every room beautiful before its land
date: 2027-01-02
status: running
type: lab
question: Does a land repainted in pieces make every room beautiful when that room fills the whole screen?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 4396): the panorama makes most rooms ugly once a room fills the screen. We look for a land that stays sharp and quiet behind a room at the nearest zoom, and still moves in depth, sideways and up and down.

## Setup

One land first: the Taiga in summer. Work folder: `airaider-data/panorama-page/` (the page `index.html`, `pan.js`; the pieces and their scripts in `work/`). Each piece of the old painting is enlarged, painted again sharp on Codex at 1774x887 (`draw.sh`), laid back by `fit.py` and joined (`join.py`, `build.py`). `view.py` shows one room over the land by the game's own rules, without a browser.

- Near ground, the trees beside the fort: at the rooms' own sharpness.
- Far land and loose trees: 1.6 times finer than now.
- Deep ground: the old colours with a stone's detail over them, no line at the join.
- Farther land lighter and hazier, the near ground darker, so that the room stands out.

## Result

Measured in build 0.6.3 at the nearest zoom, 1080p: rooms are drawn about 1:1, the near ground and the deep ground are stretched 6.3 times. That grass fills over half the height behind every room on the ground floor.

The repainting in pieces works: nine meadow pieces fit the old painting with no shift, likeness .94 to 1.00, and colour steps at the joins of at most 2.4 of 255. The other 32 pieces are being drawn.

## Verdict

Open until the designer has seen the page.
