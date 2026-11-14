---
id: D-0598
title: The unit card shows the merc's line to the leader; the first speech example is that line
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0594 gives a just-met recruit a greeting on its card. A hired merc's card shows its two speech examples (D-0361) as plain "Voice" text; they are everyday remarks to nobody ("Oh, lovely, soup again!"). The designer, 2026-11-14, playtest feedback, verbatim:

> the unit card should also have a [face] < [dialogue] -- rework the example sentence so the FIRST one there is this dialogue.

> it should be them talking to YOU (the merc leader). eg for flirty can say, "Hey cutie, checking up on me?"

## Decision

(designer) **The unit card has a face and a speech bubble too. The first speech example is reworked to be that line. The merc is talking to YOU, the merc leader: a flirty one says "Hey cutie, checking up on me?"**

Claude's build, the designer may overrule; the tone is the designer's to judge from samples:

- **The recruit AI call's first speech example becomes the card line:** what the merc says to the leader who has come to look in on them, by its personality, three to eight words. The second stays a plain everyday remark (the voice sample the quest dialogue reads).
- **The greeting of D-0594 stays its own field** (the first meeting is another moment: "it's not like I want to join you..."), also spoken to the leader.
- **On the merc card:** the face with the bubble at the top; the old "Voice" lines go. A merc made before this shows its old first remark there.
- With the AI off: a stock line by the most telling personality trait, hashed, as the greeting has.

## Consequences

- One prompt line changes with D-0594's; the same zero-context read and the same sample round to the designer cover both.
