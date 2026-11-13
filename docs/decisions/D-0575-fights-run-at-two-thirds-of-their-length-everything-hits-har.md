---
id: D-0575
title: Fights run at two thirds of their length: everything hits harder
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0207]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The combat overhaul (D-0556, D-0561) was merged with normal fights at about 22 s and boss fights at about 31 s (E-0207), on D-0561 item 7's target of 15 to 25 s and 25 to 35 s. The designer, 2026-11-13, verbatim:

> the combat changes is good, just need everything to hit a bit harder so combats end sooner, maybe 2/3 of the current combat length time.

## Decision

**Fights last about two thirds as long: both sides hit about 1.5 times as hard.** The target replaces D-0561 item 7's: a normal fight about 14 to 15 s, a boss fight about 21 s.

How it is built (details are Claude's): the same fight, faster. Mercs' damage against foe HP and foes' damage against merc HP both rise by 1.5 (the foe HP scale times two thirds, the foe hit scale times 1.5), cooldowns and timers stay, and every number counted in seconds of a fight keeps its place in the shorter fight: the clock (45 / 60 s to 30 / 40 s), Regenerating's rate, the opening window of Charging and Slow Start, Withering Blast's no-heal time. Win rates, the HP a fight costs, the clock's share and each trait's edge should read as they did in E-0207; the builder checks that with E-0207's scripts and one quick bench.

## Consequences

- Fewer actions a fight (a Magic merc casts about three times in a normal fight), so a single crit or dodge swings more. Watch in play.
- The fight stage plays the events as they come; nothing changes there.
