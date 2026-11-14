---
id: D-0623
title: Each archetype carries an authored talk cue; three gold examples dealt per recruit call; the stance deal goes
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0215]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0622 fitted the recruit prompt to the plain register. Two stand-in rounds on the same 30 lab recruits (E-0215, `samples/persona-round3.json`, `-round4.json` on the branch `code/persona-archetype`) missed the gold standard (`gold-lines-v2.json`) in two different ways. Round 3 (instruction plus one dealt sample, a dealt stance): plain but characterless and samey (9 of 30 greetings ask about pay; stew, soup or bread in about 20 lines; "You need me." copied four times). Round 4 (the model writes a verbal habit and a `cares` field first): distinct but mechanical (the habit became a catchphrase on all three lines, "darling" on five recruits; `cares` odd and over-specific; the stance still parroted). The designer, 2026-11-14, verbatim: "dont forget the goal: getting into the gold standard".

## Decision

The cheap model cannot invent how an archetype talks, so that knowledge is authored once and dealt (variety and character come from dealt inputs, not from instructions):

- **A `talk` cue per archetype** (134, written by Opus, at most 14 words: how they sound; the everyday thing on their mind), kept in `experiments/E-0215-*/scripts/talk.json`, exported into `v5/src/engine/data/archetypes.json`, shown in the prompt on each of the six dealt archetypes' lines.
- **The stance deal (D-0622, from Claude's reading in D-0614) goes**, with the `cares` field and the verbal habit: the approved lines carry their attitude through the Persona, and a dealt stance label was parroted. One sentence stays: the recruit weighs the company as the company weighs it. `named` stays dealt.
- **Three greeting examples and two card-line examples are dealt per call** from the gold lines, by hash, from Personas that share no archetype with the unit's six (replaces D-0611's one example; the copying D-0611 fixed came from three FIXED examples).
- The greeting names ONE thing the recruit does; the closing remark is of the kind the talk cues describe.
- Proof: the same 30 recruits (each judged against its own gold greeting: yes / close / no) plus 15 new ones, and a count of lines copying four or more consecutive words from a dealt example.

## Consequences

- D-0614's designer ruling stands (a mix of attitudes, no people-pleasing, the name optional); only Claude's mechanism for it changes.
- The talk cues also serve phase 2 (quest and report dialogue): the same cue can be handed to those calls.
