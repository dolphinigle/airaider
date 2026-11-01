---
id: D-0315
title: v5 foe attacks: one timed attack on the front merc, untyped, staggered start
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0310 made a foe a name and a look with stats from the level table, but did not say how a foe fights. The designer, 2026-11-01: "yes but how does enemy attack etc?" Already ruled: the fight is live, with cooldowns in seconds (D-0293); attacks target front to back, foes' too, and the player sets the squad order (D-0296); dodge is rolled per hit, and sure hits ignore it (D-0293); tokens Weak and Weak+ cut a foe's next hit (D-0296); HP carries over between a quest's fights (D-0293); a merc at 0 HP is out and takes 1 injury (D-0305).

## Decision

Claude's draft, accepted by the designer, 2026-11-01. The designer: "so what youre saying is ur confident u can create the enemy attack patterns etc right?" Claude: yes; foes have no patterns to build, and the fun rests on squad choices (a Loop Hero bet, tested in play; a boss with one telegraphed big hit is the cheap fix if fights feel flat). The designer: "ok sounds good. save record".

- **A foe has one attack on a timer.** When the timer runs out it hits, and the timer restarts, like a merc's ability, but there is no queue. Each foe's first timer starts at a random offset, so five foes don't strike at once.
- **It hits the front merc:** the first living merc in the player's order. When that merc drops to 0 HP and is out, the next one takes the hits.
- **Its hit has no damage type** (mercs have no resistances). The merc's dodge is rolled per hit. A Weak token on the foe cuts its next hit (15%, Weak+ 30%), and a merc's defensive passives cut it too.
- **Foes have no dodge of their own**; Evasive is their version (D-0295).
- **The numbers** (HP, hit size and timer) come from the quest level's table (D-0297) and are the same for every foe in a fight. Swarm splits the fight's strength into 5 small foes, so there are many small hits. Single target puts it into 1 big foe. The boss has bigger numbers, and no rule of its own.
- **The battle mods act on the foes:**
  - Evasive: the next hit on a foe deals 75% less, renewed every few seconds.
  - Thorns: each merc hit that lands hurts the attacker.
  - Regenerating: foes heal over time; Wound stops it.
  - Weak, Resistant or Immune to a type (from the family): more, less or no damage taken from that type.
- **A fight ends when one side is down.** HP carries into the next fight, and the quest moves on with no clicks (D-0305). Retreat is a button at any time.
- **Shown:** the attack pose when a unit hits and the hurt pose when it is hit (D-0314). The text UI logs each hit as a line.

## Consequences

- Squad order matters: the front merc is the tank. Swarm spreads many small hits and Single target delivers few big ones, so dodge smooths a Swarm and defensive cuts matter against big hits.
- The balancer owns the timers and how the strength splits.
