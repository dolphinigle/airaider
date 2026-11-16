---
id: E-0359
title: Thrall art table: 378 rows, one per race, gender and top skill (D-0861)
date: 2026-11-16
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can the 378 thrall rows keep the merc tables' race looks, appeal and archetype mix while every restraint, collar and temperament follows D-0861 to D-0865?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0870]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0861 to D-0865 set the thrall look on 23 samples (E-0358); the game needs one image per race, gender and top skill: 9 races x 2 genders x 21 skills (Melee, Ranged, Magic, Spirit, 17 work skills) = 378 (the designer: "combat/magic/spirit/ranged thrall has NO unique image per style"). The designer wants the table to "just follow the rules in that table" (the E-0354 merc tables), with the similarity check loosened (D-0870). If writers cannot hold the dealt restraint mix, the collar wording or the adult read, the deal or the brief changes before any image is drawn.

## Setup

- `deal.py` (seed 359) deals each row's fixed fields from E-0354 `quotas-v4.json` and the merc tables, scaled from 45 to 21 by largest remainder: body, bulge (a third of bara/musclegut/bear plus one hunk), Northern men's body hair, heritage and skin (Mediterranean rows olive), furry; the archetype family from the merc table's own mix (at most 3 per family per table), mapped to the 20 temperaments of E-0358 `temperaments.json` (22 merc-only families mapped by meaning in `deal.py`); every temperament on at least 8 rows (Masochistic and Fearful have no merc family behind them, so 8 rows each moved off the largest temperaments); restraint weight by the D-0863/D-0864 shares per temperament, pieces and collar (iron 65%, hide 35%, a front ring on about 1 in 6 iron collars, never on a Charmer, Obsessive or Devoted in bare or open rags; chains on a collar only middle/heavy, broken ones for Defiant, Menacing, Resentful); the rag cut from the merc clothing families (`bare` skimpy, `open` revealing, `fitted` skin-tight and body-hugging, `covered` the rest).
- Deal totals: 378 rows; restraints none 115 (30%), light 126 (33%), middle 89 (24%), heavy 48 (13%); 143 collars, 24 front rings; rag cut fitted 119, covered 107, open 91, bare 61; 42 large bulges.
- Writers: Opus, `brief.md`, six tables each; `check.py` holds the dealt bundles, the merc person rules, the thrall wording (collar loose and low with clear space at the throat, "its front smooth and plain all the way round", rawhide never leather, light carries no chain), no fetish, harm, torn or youthful words, Masochistic never aroused, and D-0862 (no copy of the merc on the slot).

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

- Poses (`pose-brief.md`, with the E-0354 image-check lessons), then one context-free read of a sample of rendered prompts, about 8 direct samples for the designer, and the full set on the Batch API only on the designer's go (378 splashes + 378 sheets, about $10).
- **No per-image check round for the thrall images for now.** The designer (2026-11-17, verbatim): "for the thralls i think you can skip the verification phase where you look at the images one by one for now. we are low on tokens." Re-rolls come only from the designer's own picks in the gallery. A missing bulge alone is never a re-roll (D-0905).
