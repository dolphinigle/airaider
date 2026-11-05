---
id: D-0362
title: Give the opening an earned Prestige milestone and earlier meaningful needs goals
status: proposed
date: 2026-11-05
decided-by: designer
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

Designer feedback, verbatim:

> ok some more thoughts on the game. (1) in addition to quests, need some kind of randomness per week to make the game less monotonous. ideas for example include "request boards" with specific requests. E.g., want to a hire a mercenary that has performance for birthday party, want to hire/buy a captive with specific traits, etc. Another idea is "achievement-like" stuff like "hire a mercenary", etc. antoerh diea is random events such as "double harvest yield" etc (ala rimworld). pls just record this first as todo or future todo for now. and (2) need carrot dangled in front of me. For example, you can make a prestige tiering at the top e.g., next goal: 5 prestige. reward: a 3* recruit ticket. so that player has a "target goal" in front. (3) the morale -> level cap needs to happen sooner instead of level 5 i think. what is the current one? (4) earlier stuff about all buildings having prestige is conflicting with the carrot stuff. i think you want the player to feel they have immediate goal to achieve and they should achieve it soon ish, the prestige one. pls first propose first what you recommend doing next

Further feedback:

> also on todo: balancing is still not very good right now. e.g., from my testing all the quests are like 98% success.

Future-only ideas are recorded in docs/future-todo.md. Balance feedback is curated in docs/balancer-todo.md, BT-001–BT-003. The designer requests a proposal before implementation.

Cross-check findings: E-0028 supports small Prestige gains making a research micro-goal every few weeks; removing free building inflation should preserve earned progress from real choices, not eliminate all small sources. E-0026 supports actionable needs breakdowns revealing what to improve. D-0292 makes Prestige a held, recomputed level, so rewards must be once per milestone rather than paid again on a repeated crossing. Earlier E-0043/E-0044 found sure/hopeless board swings and stressed real-outcome calibration; the new 98% report merits a focused opening check, not assumed reassurance from old benches.

## Current facts (code read, no simulation)

- P.morale.forLevel: Lv2 needs 0; Lv3 1; Lv4 1; Lv5 1.5; Lv6 2; Lv7 3; Lv8 4; Lv9 5; Lv10 8. Negative Morale supports only Lv1. setMorale recomputes supported level each week, and level-up checks the next level's threshold and XP. Gate exists at Lv3 but early scores are compressed enough to bypass several levels with a small bonus.
- P.prestige.perBuilding is 3. The three starting rooms give 9 held at recount; Library construction raises that passive total to 12. A staffed Prestige building additionally has a tier portion (10 at T1) and work portion (20 × output / maximum job slots), plus applicable bonus. A first target of 5 cannot be chosen in isolation from these sources.
- Shown odds use real local fight simulations with a smoothed share. All 24 initial runs winning yields 98%; repeated 98% is consistent with very safe encounters. This read is not a fresh outcome calibration or a diagnosis of all playtest seeds.

## Proposed next step — one focused opening-loop pass

1. **Make first Prestige earned.** Set blanket standing-building Prestige to zero, especially the free starting rooms. Retune initial Library income and early research prices together, keeping upgrade/relic contributions secondary. Do not change sources in isolation and create an opening research deadlock.
2. **Put one visible next goal/reward in the top UI and CLI.** Before Prestige opens, point to Library. Then show progress toward the first earned Prestige milestone and its one-time 3-star recruit ticket. Aim for the first reward in the first couple of deliberate weeks. Set its numerical threshold with the revised income rather than assuming the illustrative 5 works unchanged. Later milestones follow after this initial loop feels good; no large achievement system in this pass.
3. **Use an earlier meaningful needs gate.** Keep reaching Lv2 an easy first win; make Lv3/4 reward a deliberate food/housing improvement. Tune thresholds against actual needs and trait offsets, retaining later tier/level anchors unless the designer chooses otherwise. Display the missing Morale and its actionable sources next to the level goal.
4. **Restore a difficulty choice on the opening quest board.** Check displayed odds against actual fights; make easy comfortable, medium a considered choice and hard a risk for the current roster. Account for the first milestone's recruit and earlier progression gate in this same opening evaluation. No fixed target percentages proposed without that check.
5. **Validate in a small loop first.** After approval, play the first roughly eight weeks through the actual CLI on the designer's current seed and a few contrasting seeds; show weekly goal/reward, held/in-use/free Prestige, Morale cap and actual quest results. Let the designer read that before a full 240-week balance bench. Ship the player-facing goal in GUI and CLI together.

Milestones track the highest actual held Prestige reached; each reward is claimed once, with later dips not erasing it. Research still reserves held Prestige as before. The goal is an attainable next improvement, not a checklist or a requirement to spend Prestige differently.

## Deferred

Request boards, broader achievement objectives and random weekly modifiers remain future TODOs. No generated requests/events, achievement framework or bonus harvests are approved by recording them.

## Status / consequence

**Proposal only.** No parameters, rewards, UI or save state changed; no tests/sims/model calls run for this record. Designer reviews the next-step plan before implementation. D-0357 discovery continuity and the existing Balancer round-11 backlog remain recorded separately.
