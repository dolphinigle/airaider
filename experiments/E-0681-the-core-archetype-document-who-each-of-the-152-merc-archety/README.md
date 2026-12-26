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

**The check (point 2771):** two Opus readers, half each, on three things: what a fan expects at once, a wrong reading, lines that are odd or unclear alone. 102 of 152 entries changed. Misread were shundere, lecher, vengeful, smooth talker, foodie, zealot, kamidere, himedere, saint and aloof prince; missing were mostly signature words ("Ara, ara"). `apply.py review.md` puts a reader's file in. A third reader looks for archetypes that are missing. **Lesson:** a voice written from its description alone comes out sensible and loses the catchwords and the classic scene; ask first what a fan expects at once.

**The gaps (point 2771):** a third Opus reader listed 358 common archetypes from outside sources before opening ours (`coverage-list.md`), then matched them (`coverage.md`): 222 are in, 76 partly (a few words added to a neighbour), 60 missing, which come down to 30 for mercs and 13 for thralls; Claude adds the thrall tsundere. On the page were 14 and 6 marked as Claude's picks; the others are more a life story than a way of talking. **The designer picked 17 (point 2774)**, then took out two (point 2776): 164 and 33, the 15 new ones under "New" on the page. The changes Claude proposes (39) are the document's last section and "Proposed" on the page; on a yes: `apply.py --proposed`, then `page.py`. Alike pairs (part d): Claude would keep them all and set them further apart.

## Next

After the word: put who, talks and the six lines into the briefs of `tools/pools/specs.mts` in place of `what` and `talk`, then the Prestige lines (E-0680), then the to-do in the document.
