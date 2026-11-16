---
id: D-0867
title: The Hunter's Lodge hunts meat and hides together, half each; the Pasture stays the place to make one of them
status: superseded        # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0868     # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Hunter's Lodge (Hunter, Survival) makes meat or hides, one good at a time like every production building; the Pasture (Herder, Animal Handling) also makes either, fed vegetables or grain. The designer, 2026-11-16, verbatim, in two messages:

> change the hunter lodge building: instead of choosing between hide or meat, it hsould generate both at half half. this way the meat/hide generation option in farm becomes more lucrative if you need more of one of them only.

> (it also makes more sense here)

("farm" is the Pasture, the building that raises meat and hides.)

## Decision

1. **The Lodge's hunt is one product, meat and hides together.** The work that went to one of them is split half and half: a week's hunt of W work points gives W/2 meat and W/2 hides (the same units in all as before). The Lodge's player no longer picks between meat and hides; the hunt is one line with both goods on it, and its make-until target reads both (the hunt stops when both stand at their targets; Claude's reading).
2. **The Lodge's other goods stay separate choices:** herbs (the herb gathering upgrade) and fish (the fishing upgrade).
3. **The Pasture is unchanged:** it makes meat or hides, one at a time, fed vegetables or grain. It is now the way to make more of one than the other.
4. **Winter** (Claude's reading of the calendar rule: no food is gathered): the hunt's meat half is not made; its hides half still is.

## Consequences

- Values (D-0800): a hunt's W work points make W units, half of each good, so each good from the Lodge still costs 1 WP a unit; the cheapest-recipe value of meat and hides does not move.
- A company short of only one of them gets the other as a by-product it may not use (it decays at D-0850's rates: meat is perishable at 3%, hides 0.5%), which is the designer's reason to use the Pasture.
- The balancer checks meat and hides supply and the Pasture's use on its next bench.
- `design/base.md` (the Hunter's Lodge row and the goods list) follows this record.
