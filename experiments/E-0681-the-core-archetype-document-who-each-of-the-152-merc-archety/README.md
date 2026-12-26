---
id: E-0681
title: The core archetype document: who each of the 152 merc archetypes is and how they talk
date: 2026-12-26
status: running
type: lab
question: Can one short entry an archetype give all 152 a voice of their own?
verdict: written, waiting for the designer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Point 2766: the merc voices were described in several places in a few words each; one core document is to hold them all.

## Setup

Written by Claude by hand, all 152 side by side, in the form of the factions' story and voice (E-0673). The source is `docs/design/archetypes.md`; `python3 page.py` reads it and makes `raw/page/index.html` (the page) and `archetypes.json` (for the writers' prompts). Checks by code: every archetype once, six lines each, no line used twice, no gender in an entry for anyone, line length.

## Result

Page: https://claude.ai/artifact/86ATKrdkMsoN2FRHMSFRfz (slug `39688400-6680-47a6-a51b-672d99c2b575`). Waiting for the designer's word.

**The check (point 2771):** two Opus readers, half each, on three things: what a fan expects at once, a wrong reading, lines that are odd or unclear alone. Second half: 47 of 67 entries changed, 134 lines; misread were shundere, lecher, vengeful, smooth talker, foodie, zealot. `apply.py review.md` puts a reader's file in. A third reader looks for archetypes that are missing.

## Next

After the word: put who, talks and the six lines into the briefs of `tools/pools/specs.mts` in place of `what` and `talk`, then the Prestige lines (E-0680), then the to-do in the document.
