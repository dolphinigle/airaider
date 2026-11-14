---
id: D-0614
title: A recruit's greeting carries its own stance toward joining; the name is optional
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0215]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0610 made the greeting a gacha-style self-introduction: the unit's first name, then what it is good at, and the engine rejects a greeting without the name. D-0613 had the ideal lines written by hand first, checked against the lines characters say when first obtained in Fire Emblem Heroes, Nikke and Live A Hero (E-0215, `ideal-lines.json`). In those games every character wants to join the player. The designer, 2026-11-14, on the hand-written ideal lines, verbatim:

> not everyone has to say their name. the dialogues feels too much people pleaser though, its weird. our settings is different than feh/nikke/etc where the recruits wANTS the join, here its a combination, sure some WANTS to join, but others are like "i heard this opportunity" etc?

## Decision

(designer) **Not every recruit says its name. The recruits are not people pleasers: this setting differs from Fire Emblem Heroes and Nikke, where a recruit wants to join. Here it is a mix: some want to join, others "heard of this opportunity", and so on.**

Claude's reading and build, the designer may overrule; the tone is the designer's to judge from the next round:

- **Each greeting has a stance toward joining**, different from unit to unit: heard you're hiring; strictly business (terms, pay); sizing the leader up; you need me; owes you (rescued: the designer's tsundere line); nowhere better to be; a trial run; and, rarely, eager. A recruit weighs the company as the company weighs the recruit; it does not fawn or offer to serve.
- **The name is optional:** about half the greetings give it. The engine's rule that rejects a greeting without the name (D-0610) goes when the prompt is fitted.
- **It still clarifies** what the unit is good at (D-0610's goal stands: "Name's Erik. Hear ya looking for someone good with plants?" is a "heard you're hiring" line).
- **For the prompt later (not built until the ideal is agreed, D-0613):** the engine deals the stance to the call (by hash, leaning on how the unit was met: a rescue leans "owes you", the Inn "heard you're hiring" or "a trial run"), since variety comes from dealt inputs; the personality colours how the stance is said.
- The hand-written ideal set is being revised to this (stance and "named" marked on every line) for the designer's next read.

## Consequences

- D-0610's "first name, always" is replaced; its "what the unit is good at" stays.
