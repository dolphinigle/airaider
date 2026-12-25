---
id: E-0662
title: "Prestige screens for v6: the menu, a small step and a major tier reached"
date: 2026-12-25
status: running
type: lab
question: What does the player see when they open Prestige, reach a small step of its ladder, and reach a new named tier in v6?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 2388): concept art of "what happens when you open the prestige menu, and what happens when you reach a new SMALL prestige ttier and a new MAJOR prestige rung".

## Setup

- From v5 (`screens/Prestige.tsx`, `StandingUp.tsx`, `engine/base/ladder.ts`, `P.prestige.ladder`): Prestige is a level held, some of it in use; 104 steps, each with a reward; 21 named tiers (nine more locked), tier N makes the quests Lv N; a new tier brings +1 manpower, and its gift comes with the tier's own event in the paper (point 1630). A small step has no celebration of its own in v5 (point 1980); a new tier has a full screen (point 1185).
- One example through all pictures, off v5's own ladder: tier 8 Reputable, 186 held, steps 160 / 169 / 178 taken, 189 / 200 ahead, tier 9 Respected at 212 (Lv 8 to 9, manpower 14 to 15). The end-of-week picture is week 25's: 124 reached (a 2-star lootbox), next 133. Where the 186 comes from (gate 70, library 48, exhibition hall 42, guild hall 18, relics 8) is an example.
- `mock/road.py` builds the ladder's stretch from the game's own art (`raw/refs/road.png`); `compose.py` writes the prompts and `jobs.txt`; `api.py` draws them (GPT Image 2.6 Sunburst High).

## Result

Round 1, ten pictures. The menu: `p1-menu-a` a road of loot cards, `-b` a mountain climbed, `-c` a gallery with a painting for each tier, `-d` the fort with the rooms that earn it lit, the road below. A small step: `p1-step-a` in the end-of-week screen, the card springing out of the Prestige bar, `-b` falling from the top bar as the week opens; neither stops the player. A major tier, full screen: `p1-tier-a` the crowd at the gate, `-b` a painting of its own for each tier, `-c` the name spreading over the land, `-d` a tapestry in the hall.

The page: https://claude.ai/artifact/Y8M1Y8ypMff2twWTcLZG2J (slug `fc11d603-905a-4c8f-a040-b384d6b1e277`, version `1798189100-154e`; `page.py`). $0.77, first try. Haiku: every number, card and word right on all ten. Off, to fix on the picked ones: `menu-d` shows the relics' "8" four times; `menu-c`'s "Respected" plate is too dim; in `tier-a` one small figure far back may read as a child, and the quest paper grew stars; `tier-d`'s two facts are small; `step-b`'s card hides the Smithy's name. The two step pictures are whole redraws: merge only the changed spot into the accepted screen once picked.
