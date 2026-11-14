---
id: D-0618
title: The Persona is the archetypes, with a tail only when it adds something
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0215]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0616 made the Persona an archetype with a broad nature. Its "Shape" bullet (Claude's build, open to the designer's overrule) said: the archetype, then a few words on the unit's heart or temperament, three to eight words. The example personas on the Archetype Pools page (https://claude.ai/artifact/RjjzHB5EXVnV1tFaVx5Qf1) followed it, and most of their tails only restated the archetype: "Genki femme fatale nobody sees coming", "Klutz who tries twice as hard", "Noble demon who keeps every promise". The designer, 2026-11-14, reading that page, verbatim:

> im unsure that the cheaper ai can create the extra sentence like the (genki femme fatal nobody sees coming) (the "nobody sees coming") part. genky femme fatale is probaly enough right? similar to most all. the good ones are like tsundere ice queen with good heart because it ADDS something to the persona not just a corollary. worst is noble demon.

> instead of "klutz who tries twice as hard" can just write "diligent klutz" or "klutz who dont give up"

## Decision

(designer) **The archetypes alone are usually the whole Persona: "Genki femme fatale". A tail is kept only when it ADDS something the archetypes do not already say ("Tsundere ice queen with a good heart"); a tail that is a corollary of the archetype goes ("nobody sees coming", "who keeps every promise"). One archetype takes a plain word: "Diligent klutz", "Klutz who don't give up".**

This replaces the "Shape" bullet of D-0616; the rest of D-0616 and D-0617 stands.

Claude's reading of how the game's AI is told it, the designer may overrule:

- In both of the designer's good examples the added part is one of the unit's own rolled traits that the archetypes do not show: Kind gave "with a good heart", Diligent gave "diligent". So the rule the AI gets is a choice among given words, with nothing to invent: **take one or two of the dealt archetypes; then, only if one of the unit's traits is not shown by them, add that trait as one plain word or a short "with a ..." phrase.** Two to five words.
- Two archetypes from two different traits already show both, so they stand alone ("Genki femme fatale": Gregarious and Deceitful). Two from the same trait leave the other trait for the tail ("Tsundere ice queen" is Proud twice; Kind gives "with a good heart").
- The archetype list carries no sample persona per archetype any more (they were where the corollary tails came from).

## Consequences

- The 18 example personas of E-0215 are rewritten to this shape (`scripts/extra.json`), the per-archetype sample column leaves the list and the page.
- At the Persona build (not started; it waits for the designer's cuts of the list) the prompt line and its samples follow this record, and the sample round shows whether the cheaper AI holds the shape.
