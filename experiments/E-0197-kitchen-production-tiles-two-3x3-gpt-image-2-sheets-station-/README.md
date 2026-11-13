---
id: E-0197
title: Kitchen production tiles: two 3x3 gpt-image-2 sheets, station top views and recipe icons
date: 2026-11-13
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do the two 3x3 sheet recipes (top views and bold icons) carry over to a workshop, the Kitchen, whose tiles are stations that make one dish each?
verdict: Yes. Two calls, $0.0075 and $0.0079, gave nine readable station top views and nine dish icons; the recipe is in D-0550.
decisions: [D-0550]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Designer, 2026-11-13: "can you try for another production building now? in particular for the kitchen". A Kitchen tile is a station running one dish, with inputs, so it also tests how the grid shows an input shortage. If the stations came out as texture or the dishes were unreadable, the recipe would be farm-specific.

## Setup

`gen.mjs`: two gpt-image-2 low 1024x1024 calls, one per set (top views, icons), the E-0196 recipe. Nine panels each: gruel, juice, bread, cheese, meal, tea, beer, wine, and an empty station (top) or unlit stove (icons). Feast and sweets (Kitchen step 4) are left for a later sheet. Prompts are in the script (`raw/*-prompt.txt`).

## Result

Costs in `cost.json`: top $0.00751, icons $0.00788. Samples: `samples/top-sheet.jpg`, `samples/icon-sheet.jpg`. Both read at a glance: the stations (porridge pot on a hearth, press and juice, bread oven, cheese table, stew pot, copper kettle, beer barrel, wine press, bare stone counter) are distinct and the icons are bold. Used in the production-tile mock (artifact https://claude.ai/artifact/2JxpbR4Q73Nw9JqQbgn56Y) with input shortages shown as a warning badge and caption.

## Verdict

The 3x3 recipe generalises across buildings, so each production building can get its two sheets for about $0.016. Recorded as D-0550. Next: sheets for the other 13 buildings when the tiles are built, and a goods-icon sheet for inputs (the mock uses emoji for water, milk, pottery and the like).

## Next

Optional. The follow-up it suggests.
