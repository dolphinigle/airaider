---
id: E-0048
title: Archetype and body-type census of Live A Hero and NIKKE
date: 2026-11-03
status: running           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: What body types and character archetypes, in what ratios, do two popular gacha games use for their men (Live A Hero) and women (NIKKE)?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0041's unit-art table needs body and persona mixes per race and gender. The designer (2026-11-03): "research popular archetypes first ... go through each character in Live a Hero and Nikke and name their archetypes / body types as "men" and "female" "standard". EVERY ONE OF THEIR CHARACTERS ... do this properly so we DONT HAVE TO KEEP REVISITING THIS".

The designer's targets for women: on average about 11 curvy, 3 voluptuous, 2 thick, 2 soft, 10 slender and 4–5 athletic out of 32. For men: bara and hunk are the majority, humans have about 10 bara, and elves a few. No persona appears more than 4 times per race and gender. Fewer bare chests: some men clothed, some in tight clothes. The census sets the "standard" mix and adds the archetypes we are missing.

## Setup

Workflow `wf_60e2d63f-c70` (Opus agents with web search over fan wikis):
- one roster agent per game;
- classifier agents in batches of 30;
- a completeness checker per game, then a second classification pass for anything missed.

The script is saved in the session's workflows/scripts. Each character gets gender, species, one body category (fixed lists for men and women), archetype, clothing (skimpy, skintight, revealing, non-revealing, armored), focus (what the art draws the eye to: bust, butt, thighs, pecs, abs, bulge and so on) and notable design details. The designer (2026-11-03) replaced the first draft's chest-coverage field: "focus on tight/boobs/ass, bulge for men, skimpy/skintight/non-revealing clothes, and other things they notice in particular". Raw output goes to `raw/census.json`.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
