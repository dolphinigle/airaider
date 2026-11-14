---
id: D-0635
title: What a proper Spirit damage type adds: the to-Spirit conversion, one six-name vocabulary for types and Element qualities, its glyph
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0633 and D-0634 (designer): Spirit is a proper sixth damage type, neutral against the five fixed families, with the Holy essence renamed Spirit essence. The designer, 2026-11-15, going to sleep, verbatim: "should add a mod that converts damage to spirit as well. pls check since its a proper damage type what else to add. u make the decisions. nite". A look through the engine found a second list: `ELEMENTS` (Fire, Ice, Thunder, Holy, Dark, Physical), the Element qualities of Materials and relics, with names that differ from the damage types (Fire, Frost, Lightning, Dark, Physical).

## Decision

What "a proper damage type" adds, built with D-0633:

- **A "to Spirit" conversion mod**, dealt where conversions are dealt (Melee, Ranged), like "to Fire".
- **One vocabulary of six, everywhere the player reads a type:** Physical, Spirit, Frost, Lightning, Fire, Dark. The Element qualities of Materials and relics take the same names (Ice → Frost, Thunder → Lightning, Holy → Spirit; the list's order kept so the deals pick the same slot). Fighting styles named Holy, Fae or Faith are styles, not elements, and keep their names.
- **Glyph:** 💫 for Spirit as a damage type, an Element quality and the essence's fallback.
- **Quest posters and match-up hints** show a rolled Spirit weak / resist / immune like any type, in both UIs.
- **Unchanged on purpose:** Magic's elements stay Fire, Frost, Lightning, Dark (Spirit is the Spirit class's own type); a Spirit merc gets no conversion; no weak or resist to Spirit for the fixed families (the designer: "im ok keeping it neutral"); no new use for the Spirit essence yet (a proposal goes to the designer); no merc resistances; a foe's attack stays untyped inside the engine.

## Consequences

- New game needed (stored qualities and stock hold the old names).
- A later use for the essences by type (for example the forge setting a relic's Element from an essence) has one clean list to hang on.
