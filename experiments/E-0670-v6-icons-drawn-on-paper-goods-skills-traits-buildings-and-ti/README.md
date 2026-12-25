---
id: E-0670
title: "v6 icons drawn on paper: goods, skills, traits, buildings and tiles, first concept pictures"
date: 2026-12-25
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: How do v6's icons, building icons and production tiles look when they are drawn on paper, and do they read at play size?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The style is settled in words and by one cut-out (D-1103 point 2524: "looks like drawn on paper", `docs/img/concept-art/paper/icons-on-paper.jpg`), but no icon had been drawn for itself. The designer (point 2547): "pls start with initial concept arts for those." Open: how the ink and paint are laid; what a building's icon shows (a small house, a tiny room, one object); whether the work tiles are on paper too. FT-129.

## Setup

`prompts.py` writes `prompts/`; `python3 api.py jobs.txt` draws (GPT Image 2.6 Sunburst, High, transparent, text only, about $0.11 a sheet; costs in `raw/cost.json`); `page.py` cuts the sheets and builds the page.

| Sheet | What |
|---|---|
| `ic-a`, `ic-b`, `ic-c` | the same 16 icons (resources, skills, goods, a trait, an attribute, weeks, the tile brush) three ways: ink and watercolour (nearest the model), colour woodcut, ink and opaque paint |
| `bld` | Farm, Smithy, Tavern, Prison, each as a small house, a tiny open room, one object |
| `t4-*` | round 2: twelve more tiles, four a sheet |
| `tile` | nine work places seen from above: Farm, Smithy, Kitchen |

## Result

**Round 1 (five sheets, $0.51), on the page https://claude.ai/artifact/JafyBmXdRtF4XQ5yH9rz8p** (slug `8e5eeabd-9a9d-480d-86cb-43671831a9f1`; `page.py`, `page.html`, checked by `look.cjs`). Every icon came back whole, apart and truly transparent (code). Haiku named every subject on all five sheets. Weak: the shackle can pass for a bracelet; the arm ends in a stump; sizes in one sheet vary; on `bld` the horseshoe floats over the anvil. Small (its guess, from a shrunk picture): C reads best, B's cut lines blur. On dark panels the icons get a thin rim of paper by code.

The designer on round 1: a building's icon is **one object** (point 2553); icons are drawn **four to a call** from here on (point 2554); show the icons on the concept art's papers, and the tiles in the building menu.

**Round 2 ($0.32, three sheets of four tiles, `jobs-t4.txt`):**
- **On the papers:** the cut-out icons on E-0669's empty sheets and woodcuts at real screen size, by code, A, B and C switched in place; the buildings as one object.
- **Tiles in the menu:** `menu.cjs` runs a copy of E-0642's clickable menu (`raw/bm`, its `build-img.py` with the paths changed) and swaps only the tile pictures: Farm week 25 (12 tiles at 128 px), Smithy week 80 (41 at 69 px), painted and on paper. Haiku on both: the painted ones are told apart faster by their colours and fit the painted room; the paper ones blur into one brown at 69 px.

**The designer on round 2:** the colour woodcut is the main icon style (point 2559); the full icon list not yet; first the tiles, inside the accepted production building concept art, not the mock.

**Round 3 (tiles, $0.27, five 1024 px sheets of four, `jobs-c4.txt`, "its own leading colour for each picture"):** `concept.py` sets the tile pictures into `building-1-farm.jpg` and `building-3-smithy.jpg` by code, two ways (watercolour, colour woodcut) beside the painted original; rims, badges, bars and labels are the original's pixels, the goods and states come from the mock's order. Haiku found no paste fault. A 1024 px sheet costs $0.054, a 2048 px one $0.108.

Drawn before the designer said to wait, not shown yet ($0.27): `w-bld`, `w-bld-s` (the four building icons as woodcuts, at 2048 and 1024), `w-mix` (shackles, arm, iron, steel).

**Waiting:** the tiles as woodcut, watercolour or painted.
