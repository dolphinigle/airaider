---
id: D-0963
title: Currency forms are specific, generic and random; ticket items work on every kind of ticket; unit items work on mercs, captives and thralls
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0962 listed the brainstorm's items. I asked whether rerolling race and gender works on a ticket only or on a merc too. The designer, 2026-11-17, verbatim:

> volatile should be specific and generic. actually add another generic that raises RANDOM skill (if it hits a skill that exceeds its maximum star it does nothing). xp for one skill same should have generic, random, and a specific skill one. the reroll gender etc is only for ticket, doesnt make sense to reroll an existing character. the things that work for ticket should also work for material tickets captive tickets etc. the ones for "merc" should work for both merc, captives, thralls.

Then, on my question whether steering a ticket (adding a lean or raising its strength) is in, verbatim:

> steering ticket is the chaos orb variant

And then, verbatim:

> pls also record they all have stars (rarities)

Still a brainstorm: no values, drops or sources (D-0962).

## Decision

1. **Raising a star comes in these forms:**
   - specific: one named skill;
   - generic: any skill the player picks;
   - random: raises a random skill. If that skill is already at or above the item's star, nothing happens.
   - volatile: 50% up and 50% down, in a specific form and a generic form.
2. **The XP item has the same three forms:** specific (one named skill), generic (any skill the player picks) and random.
3. **Rerolling gender or race works on tickets only.** It makes no sense to reroll a character who already exists.
4. **The items for tickets work on every kind of ticket:** recruit, captive and Material tickets alike.
5. **The items for units work on mercs, captives and thralls alike.**
6. **Steering a ticket is a variant of the heavy reroll** (the Chaos Orb, D-0962 item 4). The ticket is rerolled with a steer, such as a lean, rather than having a lean added to its pre-rolled result.
7. **Every currency item has a star, its rarity**, whatever its kind: unit, ticket or relic items alike (FT-010's rule that the star is the highest a skill is raised to is how it reads on the star-raising items).

## Consequences

- [docs/design/currency.md](../design/currency.md)'s brainstorm list carries the forms and the two targets (tickets, units).
