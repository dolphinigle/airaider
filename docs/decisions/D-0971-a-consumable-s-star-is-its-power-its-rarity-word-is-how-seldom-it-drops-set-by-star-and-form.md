---
id: D-0971
title: A consumable's star is its power; its rarity word is how seldom it drops, set by star and form together
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0970's consequences tied the rarity word to the star, one word per whole star (Claude's reading). The designer, 2026-11-17, verbatim:

> i think you want to add more rarities. generic raise-a-skill-star is like really really rare, so the "legendary" for it is rarer than the "legendary 5*" for specific?

Claude agreed: the word should say how often a consumable drops, set by the star and the form, with a sixth tier. The designer, verbatim:

> yea separating rarity with STAR is the correct decision

## Decision

1. **The star and the rarity word are separate.**
   - The star is the consumable's power; on a raise, it is the highest star the raise lifts a skill to.
   - The rarity word is how seldom the consumable drops, set by the star and the form together.
   - A generic raise is far rarer than a specific raise of the same star.
2. **This replaces D-0970's "one word per whole star"** (a Claude reading in that record's consequences). D-0970's rulings stand: 4★ is the rarest regular star, and the 5★ raise is the Mirror tier.

## Consequences

- **Claude's proposal, in the Inventory System artifact** (https://claude.ai/artifact/GEYcpE5DyhhJgc5nnpkxHd):
  - **Six words:** Common, Uncommon, Rare, Epic, Legendary, Mythic. Each is about three times rarer than the one below, and Mythic is five times rarer than Legendary.
  - **A star's base tier:** 1★ Common up to 5★ Legendary.
  - **The form shifts it:**
    - specific: no shift;
    - random: one tier more common;
    - volatile, generic, Add a skill and the steering reroll: one tier rarer;
    - the volatile Add: two tiers rarer.
  - **Two examples:** the 5★ specific raise is Legendary, and the 5★ generic raise is Mythic.
- The weights and counts are the balancer's to tune.
