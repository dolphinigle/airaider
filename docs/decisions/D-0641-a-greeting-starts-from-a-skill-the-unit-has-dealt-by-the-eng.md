---
id: D-0641
title: A greeting starts from a skill the unit has, dealt by the engine
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0218]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-11-15 playtest, verbatim: "the merc greetings etc often say things that does not match their skills. for example, "windreth. i mend things." doesnt have doctoring (probably background is the cause?)". The recruit prompt asked for a greeting "starting with one thing they do, as "I cook"" and left the model to choose; with the former trade on the card's first line, a cheap model took the thing from the trade or from the example, not from the unit's skills.

## Decision

The engine deals the skill (a dealt input, not more instruction): `RecruitReq.does` is the highest-star skill among the facts the card gives (the skill leans that applied, the wild skill, the battle leans; a starter's skills are all fixed, so among all of them). The greeting line reads "...what they do, <the skill with its gloss>, in their own words; ..." and the "I cook" example goes. With no given skill the line says "one of their skills above".

The designer's note is the requirement (a greeting matches the unit's skills); how is Claude's.

## Consequences

- Prompt and request shape only; word count about the same (the example out, the skill in). A unit met before the change keeps its greeting.
- E-0218 round 3 (12 recruits, the Sonnet stand-in): 12 of 12 greetings start from the dealt skill; the former trade no longer names what they do (a "Field surgeon" dealt Artistry says "I sing, I paint, I perform").
- The bio still tells the former trade: that is the past, and the card shows the skills as data.
