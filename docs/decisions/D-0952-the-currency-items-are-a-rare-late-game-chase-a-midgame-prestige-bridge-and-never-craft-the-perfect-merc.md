---
id: D-0952
title: The currency items are a rare late-game chase, a midgame Prestige bridge, and never an easy way to craft the perfect merc
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

FT-010 (rare items that raise a skill's star) and FT-012 (orbs that add a skill, in the Path of Exile currency mould) are to be designed as one family of currency items. D-0950 lets the spine count about two items a run that raise a skill to 4★ until the design is done; D-0951 keeps 4★ recruits special. Before any item is designed, the designer set the concept, 2026-11-17, verbatim:

> ok first, lets design the CONCEPT behind this system first. the CONCEPT is twofold: currency acts as a late game chase, e.g., divine orbs in path of exile, or rare genes in rimworld. so we want LOTS of them and theys hould be rare. as an added bonus, they should also work as prestige rewards midgame to "birdge" things. we dont want to make it easy to create the "perfect" unit, like in path of exile, to keep new recruits / captives exciting (if its too easy to "craft" th eperfect merc, new recruits becomes meh).

## Decision

The currency items have three goals:

1. **A late-game chase.** Like Path of Exile's Divine Orbs or RimWorld's rare genes: the player hunts for them in the late game. There are lots of them, and each is rare.
2. **A midgame bridge, as Prestige rewards.** Some are handed out as Prestige rewards in the midgame to bridge things (this is FT-010's "we can GIVE OUT some of these items as pretige rewards").
3. **Crafting the perfect merc is never easy.** Unlike Path of Exile, the items do not make a perfect unit easy to build, so that new recruits and captives stay exciting. If crafting the perfect merc were easy, new recruits would be "meh".

Every item, number and source designed later is judged against these three.

## Consequences

- The design page is [docs/design/currency.md](../design/currency.md); FT-010 and FT-012 point to it.
- Goal 3 sits beside D-0951: the items may lift a few key skills (D-0950's about two to 4★ a run), not turn every merc into a 4★ worker.
