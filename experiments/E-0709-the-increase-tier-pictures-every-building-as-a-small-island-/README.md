---
id: E-0709
title: The increase-tier pictures: every building as a small island of land, tiers 1 to 4
date: 2026-12-27
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Which shape should the increase-tier pictures have, and do they work with the rooms accepted in E-0691?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

FT-136: the upgrade screen shows a grand picture for a building's next tier. The look is accepted (D-1103 point 2641: the whole building as a small island of land, a colour woodcut). Does it work with the rooms accepted in E-0691, one sheet of tiers I to IV a building? The designer (2026-12-28), to the proposal to start with one sample: "yup go ahead, that should be cheap right?"; "just make sure your image style etc is correct".

## Setup

- `islands.py`: the words of the accepted sheets (E-0675 `tu-smithy-1`, `tu-c-2`, E-0678 `tu-tavern`), now four tiers on one square sheet; what stands in each tier comes from the accepted room's row (E-0691 `layouts.txt`), two or three things. The accepted smithy (houses) or farm (open places) is attached for the style.
- `./draw.sh tu-<id> 1024x1024 <reference>`: Codex, no money, about 90 s a sheet; it returns 1254 x 1254, so an island is about 600 px (shown at 352 at most).
- `python3 page.py OUT`: cuts the islands (`raw/cut/<id>-<tier>.webp`) and builds the page. https://claude.ai/artifact/GmhgqthHiK4eGreZAdWNzQ (slug `7fb6e147-d182-41f0-b824-1914712effdd`).

## Result

**Round 3, tiers 2 and 3 told apart, WAITING FOR THE DESIGNER'S PICK.** The room as a box is picked (point 3233). `walls.py`, three ways, one try each: 1 (`f`) stronger materials, warm round fieldstone in timber against cold smooth blue-grey blocks; 2 (`g`) the same and the outline grows, low, square, tall and pointed, tallest; 3 (`h`) the tier's color as paint and cloth on the walls. Color distance of the upper halves (Lab) between tiers 2 and 3: 12.7 before, now 38, 32 and 32. Tiers 1 and 2 are now the nearest pair: 10, 5 (their outlines differ) and 10.

**Round 2, five shapes of the Brewery** ("can you demo several options. eg one without the buildings, one shaped like a room instaed of building, etc"). `options.py` writes the prompts, same style words and reference: A the building (round 1), B no building, only its things on a piece of ground, C the room as an open box, D the room from the front, 2:1 like the fort's rooms (3:2 sheet), E the main thing alone. One try each, 67 to 97 s. Haiku: all in the accepted style; tier 3 barely richer than 2 in B, 2 than 1 in D and E; no holes from the cutting.

**Round 1, the Brewery.** First try. Haiku beside the smithy's and the tavern's sheets: "same set"; the copper a little shinier, the details a little denser; no people or letters, nothing cut off, each tier richer.

**Next, once a shape is picked:** the table for the other buildings (two or three things a tier, from the rooms' rows), shown before the drawing ([tables.md](../../docs/design/tables.md)). Accepted sheets: Farm, Smithy, Tavern, Embassy. The ten of E-0688 were written from the older concepts (`tiers.txt`), before the rooms were conceived again: *Claude's* proposal is to draw them again with the rest, 48 sheets in all.
