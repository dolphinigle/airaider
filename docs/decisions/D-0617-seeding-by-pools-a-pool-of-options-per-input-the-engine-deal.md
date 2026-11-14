---
id: D-0617
title: Seeding by pools: a pool of options per input, the engine deals a few evenly, the AI picks or mixes
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The AI calls already follow "the engine deals, the AI picks and writes" and "variety comes from dealt inputs" (D-0304, ui-ai.md). For the Persona (D-0616) the designer set a specific way of dealing, 2026-11-14, verbatim:

> ok i think try this isntead. map each personality trait to SEVERAL archetypes. we want several per trait. THey can overlap (eg tsundere on two traits). Then, deal 5-6 to the AI from the pool (evenly spread across all its traits). Instruct the AI they can mix and match the archetypes (eg tsundere + ice queen), etc.

and then asked for it to be kept as a method:

> pls record this "way of seeding". we likely want to seed other things like clothing, etc in a similar way.

## Decision

(designer) **This way of seeding is recorded as a method to reuse; other things, such as clothing, will likely be seeded the same way.**

**Seeding by pools** (the designer's steps; the wording of each step is Claude's):

1. **One full list of options**, collected from real sources before anything is mapped (for the Persona: character archetypes from TV Tropes and the like). Each option is one recognisable label with a one-line meaning.
2. **A pool per input value.** Each value the engine rolls (each personality trait) is mapped to several options, about a dozen. Options may sit in several pools (tsundere under two traits).
3. **The engine deals five or six to the AI call, spread evenly over the unit's rolled values** (three from each of two traits, two from each of three). The pick is hashed from the seed and the unit, never drawn from the game's random stream, so a replay deals the same and the AI being on or off changes nothing else.
4. **The AI is told it may mix and match** what it was dealt ("tsundere + ice queen") and writes the result in a short set shape.
5. **The engine checks and stores** what the AI took (each label must be one it dealt), and has a fallback for when no reply comes (the first option dealt).

Claude's additions, the designer may overrule: an option carries a short list of values it clashes with and is left out of a deal that holds one of them; no option sits in more than a few pools, and a simulated deal over every combination of values must show that none is offered too often (cheap models take the famous label whenever they see it); mixes are of two at most so the result stays short.

**Where it applies next (not built):** a generated character's clothing (pools by background, race, fighting style or archetype), and other looks and flavours the AI chooses for a unit, a building or a relic. Each use starts with its own full list.

## Consequences

- A new kind of AI-chosen content is added by writing a list and its pools, not new prompt logic.
- ui-ai.md's AI call principles carry the method.
