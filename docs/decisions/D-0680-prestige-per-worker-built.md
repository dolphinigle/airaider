---
id: D-0680
title: "Prestige per worker built: standing base, tier part and PRESTIGE_RAISES deleted; buildingPerW 31, rung 0 at 33"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0501]
superseded-by:
evidence: [E-0260]
sources: []
---

## Context

D-0665 and D-0666 (the designer, 2026-11-15, verbatim: "the two slots thing sounds broken though. each worker should roughly give the same amount of prestige? armory only having one slot means the other base WP should come from added effectiveness from relic or something? otherwise thats broken right?" / "upgrading prestige buildings give BASE FREE PRESTIGE WITHOUT WORKERS???? thats broken????" / "i thought we agree that prestige buildings should NOT have wp without workers?") leave the builder how to remove the standing base and the numbers (D-0645: the balancer has the final say).

## Decision

1. A Prestige building's ◆ = `P.prestige.buildingPerW` × its work (`buildingWp`'s wp: the workers' work × its Effectiveness) + its unique bonus (unchanged: never more than the rest). Deleted: `buildingPerTier`, `standingBase` (D-0500) and `PRESTIGE_RAISES` with the "+0.1 base work" tier raise (D-0501): every Prestige building's tier step gives what every step gives (+5% Effectiveness, what it opens). With nobody working it has no work and holds nothing; the Library still opens research and Prestige once built. Morale buildings keep their unstaffed base (D-0490).
2. Numbers (E-0260): `buildingPerW` 26 → 31; `ladder.first` 30 → 33 (above a lone Library's starting Scribe in week 1, 31 × work 1.0); `buildingMax` 220 and the bonus share unchanged (they scale only the bonus now).
3. Auto-player (`policy.ts`): a second place in a Prestige building ranks 55 (80 on a Prestige wall; was 40), a Prestige tier step 50 staffed / 15 unstaffed (was 55 / 20), an unstaffed Prestige building's worth in `neededPrestige` is one worker's (was its tier part), and the ladder push lasts to 3 rungs (`ladderPushRungs` 1 → 3): with nothing unstaffed the second Prestige building was no longer built early for its sliver, and on 2 of 6 seeds the base sat Prestige-walled with 7-9 mercs for 20+ weeks.
4. Screens: the research step line drops "+14.5 ◆" and "+0.1 base work"; the building screen's sum reads "31 a point of work × this building's work 1.1" + the bonus (both UIs); an unstaffed Prestige building shows 0 and says "Nobody works here, so it holds no Prestige: it needs a worker (+1.1 work)."

## Consequences

The WP golden re-based (first change week 1, the Library's ◆). design/prestige.md, balance.md, base.md, wp-model.md and research-screen.md follow. "Every Prestige building gives the same total when maxed" (D-0300) no longer holds: a building with more places holds more.
