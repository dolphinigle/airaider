---
id: D-0621
title: In every dialogue, in-character and believable come first; no clever lines
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0215]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0620 set the bar for a recruit's first words (Animal Crossing quality; the test "who says that?"). The coordinator then showed eight plain greetings ("Uh, hi. Torren. I'm good with a shield. That's about it."; "Tarn. I set traps. Is this going to take long?"; "Oh, hey... I'm Isra. I shoot a crossbow. Do you guys do lunch?"). The designer, 2026-11-14, verbatim, in order:

> yup those are excellent. its fine you can rewrite the chuunibyou one.

> yea remove all these "clever" dialogue thing. cheesy is really bad in almost all dialogues

> not just here but in most dialogues, no "clever" stuff. it should be basically "IN-CHARACTER' is the most improtant and believabale?

## Decision

(designer) **Not only the greetings: in most dialogues, no "clever" stuff. In-character is the most important thing, and believable.**

Claude's reading and build, the designer may overrule:

- **Every line a character speaks is judged first on two things: is it in character (this Persona would say it, in this manner), and is it believable (a person would really say it, here, now, to this listener).** Wit, flourish and quotability are not goals; a plain line that is in character beats a clever one.
- **Scope:** the recruit greeting, card line and remark, the quest and run dialogue, the end-of-week speakers, the AI-off stock lines, and every sample line inside a prompt (samples steer the voice, so a clever sample breeds clever lines).
- "Most dialogues" leaves room for a character whose nature is showy (a chuunibyou, a braggart, a showman): its grand talk is in character, said in simple words.
- **Order of work:** the gold-standard lines (E-0215) are rewritten to this and shown; once accepted, the recruit prompt is fitted; then the other dialogue prompts and stock tables are brought to the same bar, from an inventory of every spoken line and sample.

## Consequences

- Prompt wording that asks for cleverness (witty, memorable, vivid, a hook) goes when each prompt is fitted; instructions stay positive (in character, believable, plain words), steered by plain samples.
