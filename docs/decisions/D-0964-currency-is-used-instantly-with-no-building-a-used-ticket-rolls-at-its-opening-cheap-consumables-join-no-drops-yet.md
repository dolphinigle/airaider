---
id: D-0964
title: Currency is used instantly, with no building and no where-the-unit-is limit; a ticket used on rolls at its opening; cheap consumables join the family; no drops until the list is full
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0960]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer asked how currency is applied: over an End week, instantly, or at a new or existing building. I proposed:
- instant use, during planning, on a unit at home;
- no building: the items sit on a currency shelf in the Stock, and the first item brings a notice;
- ticket items used on a revealed recruit before it is hired or passed.

The designer, 2026-11-17, verbatim:

> That limit seems arbitrary, remove it? ticket row: used on an UNREVEALED RECRUIT, wtf. it should be used on a ticket. when used, it removes the prerolled result, if any, and dont preroll them anymore. for these, they get rolled when you open the ticket (so have loading screen etc, its fine). agree with instant and no building. should add other "cheaper" consumables too, such as a potion of injury healing (heals an injury). btw all of them should be drop disabled for now until we have a full list, then i'll decide. likely just going to start with makings some into prestige tier rewards. what other items you recommend?

## Decision

1. **Currency is used instantly**, not over an End week.
2. **No building.** Using an item needs no building.
3. **No limit on where the unit is.** I had proposed "only on a unit at home". It is removed as arbitrary.
4. **Ticket items are used on a ticket**, unrevealed, never on a revealed recruit:
   - Using one deletes the ticket's pre-rolled result, if it has one.
   - That ticket is never pre-rolled again. It is rolled when the player opens it, behind a loading screen.
   - This refines D-0960, which rolled the new result at once.
5. **Cheaper consumables join the family**, for example a potion that heals an injury.
6. **No item drops anywhere for now.** Once the full list exists, the designer decides the sources, probably starting with some as Prestige tier rewards.

## Consequences

- [docs/design/currency.md](../design/currency.md) carries these as rules.
- The preload rule (D-0720) holds for every ticket nothing was used on. A ticket that currency was used on is the one exception, and it shows a loading screen at its opening.
