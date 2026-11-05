---
id: D-0362
title: Give the opening an earned Prestige milestone and earlier meaningful needs goals
status: superseded
date: 2026-11-05
decided-by: designer
supersedes: []
superseded-by: D-0364
evidence: []
sources: []
---

## Context

Designer feedback, verbatim:

> ok some more thoughts on the game. (1) in addition to quests, need some kind of randomness per week to make the game less monotonous. ideas for example include "request boards" with specific requests. E.g., want to a hire a mercenary that has performance for birthday party, want to hire/buy a captive with specific traits, etc. Another idea is "achievement-like" stuff like "hire a mercenary", etc. antoerh diea is random events such as "double harvest yield" etc (ala rimworld). pls just record this first as todo or future todo for now. and (2) need carrot dangled in front of me. For example, you can make a prestige tiering at the top e.g., next goal: 5 prestige. reward: a 3* recruit ticket. so that player has a "target goal" in front. (3) the morale -> level cap needs to happen sooner instead of level 5 i think. what is the current one? (4) earlier stuff about all buildings having prestige is conflicting with the carrot stuff. i think you want the player to feel they have immediate goal to achieve and they should achieve it soon ish, the prestige one. pls first propose first what you recommend doing next

Further feedback:

> also on todo: balancing is still not very good right now. e.g., from my testing all the quests are like 98% success.

Future-only ideas are recorded in docs/future-todo.md. Balance feedback is curated in docs/balancer-todo.md, BT-001–BT-003. The designer requests a proposal before implementation. Latest response and sequencing are accepted in D-0363; the updated draft below follows that ruling.

Cross-check findings: E-0028 supports small Prestige gains making a research micro-goal every few weeks; removing free building inflation should preserve earned progress from real choices, not eliminate all small sources. E-0026 supports actionable needs breakdowns revealing what to improve. D-0292 makes Prestige a held, recomputed level, so rewards must be once per milestone rather than paid again on a repeated crossing. Earlier E-0043/E-0044 found sure/hopeless board swings and stressed real-outcome calibration; the new 98% report merits a focused opening check, not assumed reassurance from old benches.

## Current facts (code read, no simulation)

- P.morale.forLevel: Lv2 needs 0; Lv3 1; Lv4 1; Lv5 1.5; Lv6 2; Lv7 3; Lv8 4; Lv9 5; Lv10 8. Negative Morale supports only Lv1. setMorale recomputes supported level each week, and level-up checks the next level's threshold and XP. Gate exists at Lv3 but early scores are compressed enough to bypass several levels with a small bonus.
- P.prestige.perBuilding is 3. The three starting rooms give 9 held at recount; Library construction raises that passive total to 12. A staffed Prestige building additionally has a tier portion (10 at T1) and work portion (20 × output / maximum job slots), plus applicable bonus. A first target of 5 cannot be chosen in isolation from these sources.
- Shown odds use real local fight simulations with a smoothed share. All 24 initial runs winning yields 98%; repeated 98% is consistent with very safe encounters. This read is not a fresh outcome calibration or a diagnosis of all playtest seeds.

## Proposed next step — one focused opening-loop pass

1. **Make first Prestige earned.** Set blanket standing-building Prestige to zero, especially the free starting rooms. Retune initial Library income and early research prices together, keeping upgrade/relic contributions secondary. Do not change sources in isolation and create an opening research deadlock.
2. **Put Prestige itself in the top UI and CLI as the visible opening goal.** Motivate reaching the next Prestige threshold through a short opening story/sequence. Library is an answer to that goal, not the headline objective. Propose the milestone/reward feature and its opening presentation first; the 5-Prestige/3-star recruit illustration is not a finalized ladder. Tune values later so the first payoff arrives soon after deliberate progress. No large achievement system is implied.
3. **Make guidance needs-driven.** Prestige pressure makes Library useful; later a level/Morale limit makes food/needs improvements useful; workforce pressure should reveal recruitment as a useful answer. Expose the pressure and actionable sources without prescribing a fixed build order. The balancer handles numerical Morale thresholds later; Lv3/4 remains a candidate, not a new accepted curve.
4. **Restore a difficulty choice on the opening quest board.** Check displayed odds against actual fights; make easy comfortable, medium a considered choice and hard a risk for the current roster. Account for the first milestone's recruit and earlier progression gate in this same opening evaluation. No fixed target percentages proposed without that check. D-0363 adds fight pacing/readability: measure the reported roughly 60-second encounters, study actual Loop Hero pacing, and use fewer meaningful actions for shorter normal fights while keeping longer bosses readable. Do not solve this by accelerating playback.
5. **Follow the new sequence.** First propose the new features for designer review; implement the agreed feature slice in GUI and CLI, then do a fast balance pass, then return to the designer's playtest. A short opening CLI run across a few seeds is a candidate check, not permission for a long 240-week balance project. Balance should include goal/reward pacing, Prestige, Morale, quest risk and hit/action counts/readability.

Milestones track the highest actual held Prestige reached; each reward is claimed once, with later dips not erasing it. Research still reserves held Prestige as before. The goal is an attainable next improvement, not a checklist or a requirement to spend Prestige differently.

## Deferred

Request boards, broader achievement objectives and random weekly modifiers remain future TODOs. No generated requests/events, achievement framework or bonus harvests are approved by recording them.

## Status / consequence

**Feature details remain proposed.** D-0363 accepts the direction, removal of blanket building Prestige and the staged work order. No parameters, rewards, UI or save state changed here; no tests/sims/model calls run. Next is a NEW FEATURES proposal before implementation/balancing, following compaction. D-0357 discovery continuity and the existing Balancer round-11 backlog remain recorded separately.
