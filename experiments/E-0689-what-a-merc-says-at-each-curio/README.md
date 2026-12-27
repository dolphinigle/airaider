---
id: E-0689
title: What a merc says at each curio
date: 2026-12-27
status: planned
type: lab
question: Can every archetype have its own two lines at every curio, spoken to the person when the curio is one?
verdict:
decisions: [D-1103]
commit:
---

**Waits (point 2881): the designer keeps the archetype's one generic curio line (E-0684) for now. Start this only on their word.**

## Question

The to-do FT-140: the merc says something at each curio. The designer: "we dont split by gender for curio" (point 2851); "and if you still got spare, do the curio one too after"; "also special rule for curio: if the curio involves talking to an NPC, the line should be them talking to the NPC" (point 2875).

## Setup

- `curio.py`: the 4,680 curios of [E-0676](../E-0676-quest-locations-and-curios-for-v6-the-tables-the-art-styles-/README.md) `final/`, the 195 voices of [E-0684](../E-0684-every-line-a-merc-or-thrall-says-the-whole-list-for-one-arch/README.md); two lines each: B as they step up (the chance is even or better), S when it worked. One set for man and woman. All of it is 1,825,200 lines.
- **Persons are spoken to:** the 1,457 curios of kind "person" are marked in the prompt, both lines are said to them as "you", and the reader fails one that is not. Animals and things are free.
- Which way it was dealt with is never said, since a curio has two skills (Claude's pick of point 2783: the same lines for both).
- The first 1,080 are the curios of the first set of pictures (`first.json`: loot box, prize, barrier of each place); then the rest in a shuffled order.
- Opus medium with thinking, 40 curios a call; Sonnet low reads each call at once; what fails is written again, at most three rounds. Code refuses what is too like another line or said by eight other voices at that curio.
- `python3 curio.py run c1 --lanes 40` resumes; `look c1 20` shows lines by chance. `STOP_AT` (epoch seconds) stops new calls.

## Result

Pilot: 8 voices, 40 curios (`raw/pilot`).
