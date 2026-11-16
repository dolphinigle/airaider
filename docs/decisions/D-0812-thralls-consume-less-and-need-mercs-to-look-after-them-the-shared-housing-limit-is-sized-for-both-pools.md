---
id: D-0812
title: Thralls consume less and need mercs to look after them; the shared housing limit is sized for both pools by the balancer
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0810 put mercs and thralls on one housing limit with a thrall at 0.8 of a merc, and Claude's fitting reused the room ladder (4, 8 / 12 / 15 / 17) as that limit. The designer, 2026-11-16, verbatim, in order:

> the advantage of having thralls is that they consume less. the disadvantage is you have to assign mercs to "take care" of them.

> with merc and thrall sharing a cap you should cap it properly. 17 for both is too low.

> its balancer's job.

What the game does today: a thrall draws no wage and has no needs; its Terror comes from two dreads whose goods total two thirds of a merc's needs (D-0299). Looking after them is the Torture Chamber's Thrall master Job (Intimidation, up to 4 places), without which Discipline gives nothing; but a master's work is added in full to every thrall (`P.morale.servicePerWp`), so one master looks after sixteen thralls as well as one.

## Decision

1. **The trade of a thrall** (designer): it consumes less than a merc, and it costs mercs' work to look after. Both sides must be real in play.
2. **The shared housing limit is sized for both pools, and its numbers are the balancer's** (designer). This replaces D-0810 fitting point 2's reuse of the room ladder. Claude's starting ladder, from D-0809's two ladders at 0.8 a thrall: **6 at build, then 10 / 15 / 21 / 25**, then the soft cap; the balancer sets the real one so a merc-only company and a mostly-thrall company both reach the late game.
3. **Looking after thralls scales with how many there are** (Claude's fitting of point 1): the Thrall masters' work is shared among the thralls instead of given whole to each, so more thralls need more masters or a better one; `P.captives.thrallsPerMaster` (the balancer's; starting 4) is how many one ordinary master keeps fully in line, beyond which every thrall's Discipline falls in proportion. Only mercs can be Thrall masters. No new building or Job.
4. **"Consumes less" stays as it is**: no wage, dread goods at two thirds of a merc's needs. The balancer reads whether that is felt and may widen it.

## Consequences

- A mostly-thrall company pays in masters: at 4 a master, 16 thralls take 4 mercs off other work.
- Built with D-0809 points 3 and 4 and D-0810 in the next round, then benched: both playstyles' rungs, gold and Terror by week; the masters a thrall company needs.
- D-0810's open question (which building's tier the limit reads) stands.
