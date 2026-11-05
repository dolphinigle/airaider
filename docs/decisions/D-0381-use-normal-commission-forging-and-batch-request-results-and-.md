---
id: D-0381
title: Use normal commission forging and batch request results and prepare held captives for orders
status: superseded
date: 2026-11-05
decided-by: designer
supersedes: []
superseded-by: D-0383
evidence: []
sources: []
---

## Context

Designer, verbatim:

> why are the three offers made fixed types instead of completely random? do offers have expiration (eg i want this but not this week, or a "chase" goal?)? i think a core issue with the current quests system is lack of agency, e.g., say theres a request for a male captive. then i can't "aim" for a male captive. or is this system actually built? because pretty sure this was planned. for commission should work the same as forging gear. whyis the purpose engine decided instead of AI? result flavor is definitely something we want, same batch call as the other "end of week" things, if any. ok so instead of skill stars, maybe skill level is better? so for example theres an order for captive with farming >= 10. then from my list of captives i find one, then trait him up to farming 10 with the training pit building, then send it. is more rewarding yea? i think might want a separate set of captives then: a captive that can work and captives thats just kept "in case an order came" -- they should have different caps. for the working captives the cap is via the cell thing, so limited. but keeping non working captive should be more "free". converting non working to working captive is done via eg torture chamber or something. what do you think? relic, who is star only, can use your version.

Then, verbatim:

> you can even add things like, for the captive request (so captive request can only used the non working captive slot) special "training" they want, done in a similar way as "forging". eg they want a docile trait or something and it can be done (a non-working captive only trait) to add value?

## Decisions and design directions

Firm corrections:

- Commission forging should use the **same mechanics as ordinary gear forging**, replacing D-0380's proposed guaranteed client conversion. Existing costs and one-roll outcomes apply; exact handling of client eligibility/final gear remains for the revised plan.
- **Request result flavor is required**, in the same end-of-week batch as the other weekly results. It is not an optional separate request-result call or an AI judge. Engine resolves facts first, then AI writes flavor.
- **Captive requests use the non-working captive pool.** Working captives remain tied to their cells. Preparing request captives can include special training traits such as Docile, specific to the non-working captive system and adding value. D-0382 makes the proposed pool/conditioning operation explicit for review; do not silently merge it into ordinary personality/combat traits.
- Existing star/quality-based relic buyer approach remains acceptable.

The designer reopens offer mix/expiry, acquisition agency, skill-level qualifications instead of talent-star gates, and two captive pools with cheaper holding capacity and conversion to workforce. These are design questions/directions for D-0382, not blanket approval of its new timers/caps/training/targeting rules. Six saved types D-0379 remain. Factions after v5, hosting/relic loans/sponsored expeditions/paid burdens rejected.

## Current-code facts, not new implemented features

War Room T2 targets ticket kind (including captive) and specific goods for next week's board, within its budget. It has **no gender, trait or skill filter** (types/quest.ts WarRoomTarget; quest/board.ts wantedDrop). Training Pit gives captive character XP; only merc trainees drill battle skills. It does **not** provide selected work-skill training (roster/index.ts weeklyXp). Current farming work skill is Nature. All kept captives currently need individual cells; no held/workforce split or held-only conditioning exists.

## Consequences

D-0382 revises the operating plan around pursueable requests, preparation and explicit pool roles. No game code, prompts, models, tests/sims or research sweep. Record the new goals and balance implications; show proposal before implementation. Events remain a separate later loop.
