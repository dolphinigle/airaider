---
id: D-0269
title: "Foe spikes are fair when they carry a counter"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0268]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0268 let foes cheat, bounded by "nothing bullshit", which included the cap on big hits against the target's max HP (40% hidden, 50% shown; D-0115 → D-0178). The designer, 2026-10-26: "bullshit is partially fine, for example some mobs in darkest dungeon can do 30 damage in one hit (eg the ones that take two sapces) -- weak to stuns."

## Decision

Everything in D-0268 stands except what "nothing bullshit" means. **A foe may land a spike far past the merc rules, even past the max-HP cap, when it carries a counter the player can read and play to.** Darkest Dungeon's big two-space foes are the model: a hit that can take a merc from full to Death's Door, and a low Stun resistance so a stun shuts it down. The cap stays the default for foes with no such counter.

## Consequences

- "Nothing bullshit" now means every spike has an answer, not that spikes don't exist.
- The counter must be visible before it matters (the quest preview and the foe's info show the weakness).
- The balance pass (v4-scope owed item 2) gives big foes their spike and its counter (working: the two-space foes, low Stun resistance, beside the move resistance already owed).
