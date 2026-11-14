---
id: D-0610
title: A recruit's greeting is a gacha-style self-introduction: its name and what it is good at
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0215]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0594 gave a just-met recruit a greeting written by the recruit AI call: its first words to the leader, by personality, with a nod to how it was met. The sample round (E-0215, 16 units, shown to the designer as an artifact) read as mood pieces: "Well, well. You look like trouble, and I like trouble. Lead on, but slowly." They say nothing about who the unit is or what it can do. The card line (D-0598) was judged decent. The designer, 2026-11-14, on the samples, verbatim:

> the card line is decent. the greeting isnt, i think the goal should be to clarify. its like the one liners from gacha games, eg check Nikke, fire emblem heroes, live a hero. E.g., something like "Name's Erik. Hear ya looking for someone good with plants?".

The reference is the line a character says when first obtained in a gacha game (Goddess of Victory: Nikke, Fire Emblem Heroes, Live A Hero): one or two short sentences that give the name, what the character is or does, and its attitude to the player. (A web search for the games' quote lists returned no quote pages; the shape above is the designer's example and the well-known form, not a quoted survey.)

## Decision

(designer) **The greeting's goal is to clarify: a gacha-style one-liner, like "Name's Erik. Hear ya looking for someone good with plants?"**

Claude's build, the designer may overrule; the tone is the designer's to judge from a new sample round:

- **The greeting says the unit's name and what it is good at**, in its own voice, to the leader: its first name, then its best skill (its fighting skill and style when it has one, else its best work skill) or its trade, as plain words a player recognises, as an offer or a hook. One or two short sentences, about 8 to 16 words. Its personality colours how it is said, not what it is about.
- **The facts in it are the unit's real ones** (the engine gives the call the unit's top skills in words, as it already gives them for the bio): the greeting never claims a skill the unit lacks. The engine rejects a greeting that does not hold the unit's first name (the stock line stands then).
- **A captive's greeting has the same shape** with a captive's attitude: "Gulren. I can swing a pick. Untie me and I will."
- **The stock greeting (AI off)** is built the same way from data: the name in one of a few voices by the unit's most telling trait, then a hook for its best skill from a small table (one or two lines a skill).
- How it was met may colour the line but is no longer its subject. The card line (D-0598) stays as built.

## Consequences

- The greeting answers "who is this and why would I hire them" on the just-met card, beside the chips that show the same as data (D-0467 holds: the line names only given facts).
- One prompt line and the stock tables change; a new sample round goes to the designer.
