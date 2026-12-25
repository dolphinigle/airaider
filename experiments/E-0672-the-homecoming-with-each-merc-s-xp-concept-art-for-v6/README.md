---
id: E-0672
title: "The homecoming with each merc's XP, concept art for v6"
date: 2026-12-25
status: running           # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: How does the homecoming show each merc's XP, a new level and a level held back by Morale, beside the prizes already accepted?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 2568): "oh right homecoming merc XP isnt drawn, lets do that next since its simple." The accepted picture `loot/quest-end.jpg` shows the squad and the prizes and nothing on XP. v5 (`present/Homecoming.tsx`, `engine/week/homecoming.ts`): one card a merc, the bar filling, "LEVEL UP", or held back with the Morale it lacks.

## Setup

`mock/make.py` puts the merc cards (paper, the accepted wood carving at the left end, point 2545) on the accepted picture; `mock/shot.cjs` photographs them for the painter; `api.py jobs.txt` draws (GPT Image 2.6 Sunburst High). Three states, one a merc: a new level, plain XP, held back.

- **`a1`, one screen:** the accepted picture as it is, the three cards at the right of the squad under the prizes.
- **`b1`, a moment before the prizes:** the squad spread over the gate room (points 308, 309), a card over each; the prizes come after.

## Result

Drawn, waiting for the check and the designer.
