---
id: D-0938
title: A competent player seeks 4★ or better workers for its Jobs; the spine does not stop the skill near 12, and the Inn is the lever
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0951            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0937 made finding better workers the midgame and late-game lever and left the pace to the balancer. The balancing guide's spine still reads a worker's Job skill as stopping near 9 to 12 (a 2★ or 3★ skill). After the fifteenth compact the designer, 2026-11-17, verbatim:

> the takeawya: balancer should not assume skills capped at 12. players with agency will try to get 4* or higher units suitable for the jobs
> its why Inn is important.

## Decision

1. **The competent player's workers reach 4★ or better in the Job they work.** The spine does not assume a Job skill that stops near 12. A 4★ skill's cap is 17 and a 5★'s is 20 (D-0298), so the late spine is budgeted on those caps, reached as the game goes on.
2. **The Inn is how a player gets them.** Its recruits, with the Wanted notice and quest recruits, are where a 4★ or 5★ worker for a given Job comes from. The Inn's offer of high-star workers is balanced to make this reachable for a player who looks for it.
3. **The 2★ worker who is never replaced stays the floor** (D-0937). The gap between the floor and the 4★+ base is what the steep Morale requirement (D-0936) rewards.
4. The pace (by which level or week a competent base's Job workers hold 4★ and 5★) and how a recruit's Job skill grows to its cap are the balancer's.

## Consequences

- The balancer re-derives the spine with 4★ to 5★ Job skills late, checks that the Inn actually offers them often enough, and that the auto-player hires them into the Jobs they suit.
- The guide's "the 2★ skill is the competent base" (section 1, rule 3) is replaced by this.
