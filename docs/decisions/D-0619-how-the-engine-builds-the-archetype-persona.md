---
id: D-0619
title: How the engine builds the archetype Persona
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0215]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0616 (the Persona is an archetype), D-0617 (seeding by pools) and D-0618 (the archetypes, a tail only when it adds) are the designer's. The list is final for the prototype: 134 archetypes and a pool for each of the 24 personality traits (`experiments/E-0215-*/archetypes-v2.json`, after two rounds of the designer's label rulings). This record is how the engine builds it; every line is Claude's and the designer may overrule.

## Decision

- **Data.** The engine holds the list and the pools as one data file exported from the experiment's JSON (name, meaning, gender, the gendered words, clashes; the pool of each trait). The experiment folder stays the source; a small export script writes the engine's file.
- **The deal.** Six archetypes per recruit, by hash of the game seed and the unit's id (no random draw, so the golden does not move). A recruit has one to three personality traits: all six come from the one trait, three from each of two, two from each of three. Skipped: an archetype that clashes with any of the unit's personality traits, one already dealt, and a gendered word of the other gender. Short hands are topped up from the unit's pools. "team mom/dad" is dealt as "team mom" to a woman and "team dad" to a man. The mood trait is not in the deal.
- **The call.** The recruit request carries the six, each with its one-line meaning. The reply has two fields: `archetypes` (one or two of the six) and `persona`. The prompt line, in D-0618's words: take one archetype or mix two; add a word only for a trait of theirs the archetypes do not already show; two to five words. Its samples are the designer-approved ones ("Tsundere ice queen with a good heart", "Genki femme fatale", "Diligent klutz"), each shown with its traits. The dealt Persona openers of D-0548 and their shapes go.
- **The check.** `archetypes` must be one or two of the dealt six; `persona` is one short line (the length cap drops from 180 characters to 60). The engine does not test that the phrase contains the archetype words (a model may write "sadistic" for sadist); the sample round shows whether it holds. One call, no re-roll (the standing single-shot rule).
- **Stored.** `m.archetypes` (the one or two taken) beside `m.persona` (the phrase). Nothing reads `m.archetypes` yet; it is there for the lines and for the generated picture later.
- **With the AI off, or the field rejected:** the Persona is the first dealt archetype's name and `m.archetypes` holds it.
- **Readers.** The card, the greeting, the quest and end-of-week prompts read `m.persona` as before. Captives get a Persona like anyone (D-0613 removed only their greeting and card line).

## Consequences

- Checks: the full suite and the golden (text only, no rule change); a test that every legal hand of one, two and three traits, for each gender, gets six distinct archetypes with no clash and no wrong-gender word; a zero-context read of the rendered recruit prompt; a sample round on the Claude stand-in for the designer.
- No save compatibility: a merc met before keeps its old Persona text and has no `archetypes`.
- The greeting fit (D-0614: the engine deals the stance, the name check of D-0610 goes) is the next job, not this one.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
