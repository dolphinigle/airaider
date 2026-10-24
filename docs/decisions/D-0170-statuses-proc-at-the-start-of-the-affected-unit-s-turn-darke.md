---
id: D-0170
title: "Statuses proc at the start of the affected unit's turn, Darkest Dungeon style"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by: D-0189            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0016]
sources: []
---

## Context

How statuses apply was open (design/mercs.md; NOW list 1, "Pokémon style or Darkest Dungeon style", Claude leaning DD). In E-0016's first fight a Bleed ticked on Ulfar at the start of his turn. The designer, 2026-10-24: "i think for status effects etc, it should be like dakrest dungeon that it procs at start of turn."

## Decision

- **Statuses proc at the start of the affected unit's turn,** as in Darkest Dungeon: a damage-over-time ticks then, and the status's duration counts down then.
- Working (Claude): a stun is spent by skipping that turn.

## Consequences

- Settles "Pokémon or DD style" for timing. The buff/debuff system as a whole is revisited after the v4 build (NOW step 8, DD2 and Limbus Company as inspiration).
- design/mercs.md says it.
