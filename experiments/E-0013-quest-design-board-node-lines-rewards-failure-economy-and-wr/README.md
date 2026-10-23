---
id: E-0013
title: Quest design: board, node lines, rewards, failure, economy and writer lab
date: 2026-10-24
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: "What quest shape (stars, expiry, node lines, rewards, failure, injuries, gold) gives a Darkest Dungeon week loop where losing costs gold and picks are real choices, with light AI text on engine numbers?"
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Step 4 of the plan (NOW.md). The designer ruled the frame (D-0122): 3 random quests a week, level + stars + expiry, reserve one (a new reserve replaces it), losing injures the goers, each merc quests, rests or gets healed each week, rewards mostly gold, rarely materials, a gold recruit gacha, light action writing on engine numbers. Claude proposes the rest: what a star means, expiry, node lines, check nodes, retreat, failure pay, injury traits, gold numbers and the writer prompts.

What would change our minds: star budgets that leave quest odds flat across stars (stars mean nothing), an economy where one loss spirals or losses cost nothing, or writing that reads novel-like or templated.

## Setup

- **A, stars (sim):** the E-0012 sim (DD math), quest shapes by squad size, threat budget × m, Lv 1/5/10: quest win, downs (injuries) per merc, retreat split. `exp/a-stars.*`.
- **B, writer lab:** card prompt (board) + run prompt (departure), Sonnet as the cheap-model proxy, a context-free Opus verifier per prompt. `exp/b-writer/`.
- **C, economy (sim):** the week loop on A's tables: gold, injuries, recruits, benched weeks. `exp/c-economy.*`.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
