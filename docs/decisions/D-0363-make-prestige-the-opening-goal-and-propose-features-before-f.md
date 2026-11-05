---
id: D-0363
title: Make Prestige the opening goal and propose features before fast balancing
status: accepted
date: 2026-11-05
decided-by: designer
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

Designer responds to D-0362 and requests a compaction checkpoint before work, verbatim:

> (1) agree. (2) the visible next goal should be PRESTIGE. in the real game i think players are given motivation to reach next prestige as an opening sequencestory. (3) i think it should be needs-driven. improvements are. for example, early on the need is to get prestige, so library makes sense because it gives prestige. then they might start to need morale because of level, so farm. then workforce, etc. (4) yes. also should blaancer fix the fight balance: the fights last for like 60 seconds now? pls check loop hero, the long fights are for bosses, earliers should be faster. so less hits instead of super fast battles, player like watching as long as its understandable. right now its completely not undesrtandable. yup the morale gating needs to be fixed by balancer after. ok current plan is: first you propose what are the NEW FEATURES first. then after that do a (fast) balancing, then i playtest agn. ready for /compact before we begin all of these without losing data.

## Decision

- Remove the blanket standing-building Prestige source (D-0362 point 1 agreed). Execution remains staged below; no parameter has changed in this checkpoint.
- The visible opening goal is **Prestige itself**, motivated by a short opening story/sequence. Library is a way to satisfy that need; “Build Library” must not replace the Prestige target as the top-level carrot. Specific target values/reward ladder/story text remain to be proposed. The earlier 5-Prestige/3-star recruit example is an example, not a fully accepted numerical ladder.
- Progression is **needs-driven**: first the desire for Prestige makes Library valuable; later level growth creates a Morale/food need; workforce pressure follows as it arises. Do not turn Library → Farm → workforce into a forced, fixed construction checklist. Guidance should expose the current pressure and useful ways to answer it. Food guidance must reflect the actual production/service chain.
- Restore meaningful quest difficulty choices, with the balance pass also addressing battle duration/readability. The reported roughly 60-second fights need measurement. Normal encounters should resolve faster than bosses through fewer meaningful hits/actions, while retaining readable, watchable action. Increasing playback speed is not the requested solution.
- Research actual Loop Hero combat pacing as a reference **after this checkpoint**, during the combat work. Do not claim its fight lengths have already been checked or copy an unverified target time. Distinguish engine simulation seconds, displayed hit/action count and GUI wall-clock playback while diagnosing this game.
- **Order:** propose the NEW FEATURES first for designer review; proceed with the agreed features, then a **fast** balance pass (Prestige economy, needs/Morale gating, quest challenge, fight length/readability), then designer playtesting. Numerical Morale gating belongs to that later balance phase. No full 240-week sweep or large redesign is implied by “fast.”
- Weekly request boards, broader achievement-like systems and random weekly modifiers remain future TODOs. Their inclusion in the new-feature proposal is not automatically authorized by recording them.

## Checkpoint / implementation status

Stop now for compaction. On resume, read NOW, this record, D-0362, balancer-todo and future-todo. The very next deliverable is the feature proposal, not code, balancing or a long reference study. All new work above is unimplemented. No tests, simulations, model calls, browsing or server changes in this checkpoint. Shipped speech/voice changes remain intact.
