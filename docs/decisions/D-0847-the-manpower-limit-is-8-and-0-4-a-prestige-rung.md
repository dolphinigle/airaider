---
id: D-0847
title: The manpower limit is 8 + 0.4 a Prestige rung
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0355]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0815 started the limit at 6 + 0.5 a rung and left the numbers to the balancer. The bench (E-0355), on the hard limit: mercs sat at 6 from about week 3 to week 15 (a median 13 weeks with no merc added, up to 25), the limit was hit in 45% of weeks 1 to 10, and a seed slow to its second rung could not add the hand that would earn it (three of twelve seeds at 8 to 15 rungs by week 60). The limit has since become a soft cap (D-0839).

## Decision

`P.prestige.manpower`: base 6 → **8**, perRung 0.5 → **0.4** (the balancer's recommendation).

- The opening is paced by rooms, which are cheap, until about week 20; the limit is not the first wall a new player meets.
- The mid-game is unchanged: about 18 at week 60 and 24 at week 120, as at 6 + 0.5. There the limit binds in 54% of weeks 21 to 60 and 90% of weeks 61 to 120: a line the player pushes with Prestige.
- With the soft cap this is the line the player normally stays under; the penalty for passing it is D-0840's.

## Consequences

- Set in the soft-cap branch (`code/manpower-soft-cap`), which re-bases the golden; measured on the hard limit with thralls at 0.75, so the next bench reads it again with the soft cap and thralls at 0.5 (D-0843).
