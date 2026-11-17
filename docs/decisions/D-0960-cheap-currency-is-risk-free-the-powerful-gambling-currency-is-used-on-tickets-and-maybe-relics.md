---
id: D-0960
title: Cheap currency is risk-free; the powerful currency is the gamble, and the gambling kinds are used on tickets
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0953 goal 5 made using currency a gamble that never bricks a merc, and left open where the gamble lives. I proposed three places: on mercs, where chance only picks which good thing happens; on tickets before their reveal, as a real gamble; on Materials and relics, as a real gamble. The designer, 2026-11-17, verbatim:

> for (5) this specifically isa bout the more powerful currencies. cheap ones (eg raise to max 2.5*) should be risk free. the gambling ones used on tickets yes.

and then:

> and maybe on relics

## Decision

1. **The gamble is for the powerful currencies only.** Goal 5 of D-0953 applies to them.
2. **The cheap currencies are risk-free.** An example is one that raises a skill to at most 2.5★.
3. **The gambling currencies are used on tickets** (Unknowns), before the reveal, **and maybe on relics** (and the Materials they are forged from). Nothing on a merc the player already owns can be bricked by them.

On the ticket rework, verbatim:

> i think its fine to keep the old preroll version -- the pre-rolled stuff just gets deleted if you gamble on the ticket

## Consequences

- **Tickets keep their pre-rolled result** (D-0720's preload). Using a gambling currency on a ticket deletes its pre-rolled result, and a new one is rolled with the currency's effect.
- Open: relics are a "maybe" (forge.md rule 8's Material currencies would be that gamble); whether the rare risk-free kinds (such as D-0950's raise to 4★) are used on a merc directly.
