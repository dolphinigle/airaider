---
id: E-0672
title: "The homecoming with each merc's XP, concept art for v6"
date: 2026-12-25
status: done           # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: How does the homecoming show each merc's XP, a new level and a level held back by Morale, beside the prizes already accepted?
verdict: One screen, accepted: a row of paper XP cards at the top, the prizes under it, the squad evenly apart on the floor.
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

**Round 1 ($0.15, two pictures), page https://claude.ai/artifact/Mzyd4yU6N7A6ouBL382mdg** (`page.py`). Haiku read every name and number right on both, and each portrait as its own merc. Understood at a glance: `b1` 8 of 10, `a1` 6 (more on the screen, smaller cards). Off: in `a1` Hesk's strip hardly shows its two colours; `b1` has six small people at the gate, asked for in the prompt and not in the accepted picture.

**The designer (point 2570):** XP above the prize cards, the mercs evenly apart, one facing left.

**Round 2 ($0.15, `c1`, then `c2` as an edit of it), same page, "C":** `mock/make.py` pastes the working version (`c.html`): three XP cards over the whole width at the top, prizes under them, the squad over the floor, "Continue" small in the corner. Haiku: all words right, no overlaps, mercs at about 0.20, 0.48, 0.74 of the width; Hesk turned left in three-quarter view, not a clean side view, also after the edit. Maren's full bar came out so dark that it read as empty: brightened by code (`c2f`).

**Accepted (point 2574):** "yup looks good. pls record as final concept art for this." Saved as `docs/img/concept-art/loot/quest-end.jpg`.

## Verdict

One screen holds XP and prizes. The three cases of a merc's XP (plain, new level, held back) read from one card shape. To build: FT-133.
