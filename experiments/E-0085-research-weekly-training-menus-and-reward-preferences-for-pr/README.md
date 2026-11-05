---
id: E-0085
title: Research weekly training menus and reward preferences for prisoner preparation
date: 2026-11-05
status: done
type: research
question: Which Monster Rancher training and RimWorld reward preference patterns support a focused weekly prisoner preparation menu?
verdict: "Official manuals support central scheduling/targeted drills and persistent reward-kind preferences; propose a unified training planner with facility limits, not a second life simulator."
decisions: [D-0384]
commit: 2341a31e
---

## Question

Designer asks to plan the larger prisoner/workforce/training feature, suggests a Monster Rancher-style training menu and persistent reward-preference checklist like RimWorld. Research should verify the concrete reference patterns, distinguish imported principles from new airaider rules, and avoid adding unrelated fatigue/aging or faction systems. This is a proposal before implementation.

## Setup

Read latest D-0381/0382, requests.md and current training/captive/targeting spec, plus findings E-0002/0027/0028/0030 and E-0013 expiry/sink cautions. Browse developer/publisher manuals or announcements for Monster Rancher1&2 DX and RimWorld reward preferences. Record exact sources/queries below. No game/model/API calls, tests, simulations, screenshots or UI implementation. Question recorded before browsing.

## Sources and reproduction

Accessed 2026-11-05. Queries: site.koeitecmoamerica.com monster rancher 1 2 DX manual training drill errantry rest; site.koeitecmoeurope.com monster rancher 1 2 DX manual training; site.ludeon.com "reward preferences"; site.rimworldwiki.com "reward preferences"; site.ludeon.com/blog/2020 "Quests now offer three reward options". Followed official product/manual links and developer release article. No installed game audit or current balance/version completeness claim.

- [Official Monster Rancher1 DX training manual](https://www.koeitecmoamerica.com/manual/mrdx/mr1/en/2200.html): Schedule assigns work/training/battle/rest, with visible growth and resource/time consequences. Extended training is a month. Do not import its exact durations into one-week airaider.
- [Official Monster Rancher2 DX Ranch manual](https://www.koeitecmoamerica.com/manual/mrdx/mr2/en/2200.html): central Ranch commands; drills strengthen particular abilities; paid errantry develops abilities/techniques; training outcomes, fatigue/rest and calendar tournaments are described. The relevant adaptation is choosing training and observing results. Our work-skill XP, prisoner tags and induction are not Monster Rancher rules.
- [Official Monster Rancher2 training hints](https://www.koeitecmoamerica.com/manual/mrdx/mr2/en/2400.html): loyalty/nature affect training, training style/stress affect lifespan. These facts confirm a larger simulation exists in the source; **not recommended additions** to this v5 feature, whose existing needs/talent/time/facility constraints suffice.
- [Official product overview](https://www.koeitecmoamerica.com/mrdx/): training/battling and training records. No art/assets reused.
- [Ludeon May2020 developer update](https://ludeon.com/blog/2020/05/update-may-2020/): reward preferences suppress unwanted goodwill/royal-favor kinds while quest rewards stay varied. This is the persistent preference idea, **not** proof RimWorld lets players request a male doctor or guarantees all desired traits. Person filters and an in-budget next-board guaranteed target are our extension of existing airaider War Room.

Community RimWorld quest index was a discovery/cross-check lead, not needed for the final pattern claim. Initial paginated Ludeon blog open returned403, direct developer article then opened successfully. GameFAQs/LegendCup/unknown PDFs were search results only; no detailed training odds, stat gains, advanced rotations or player experiments adopted. No screenshots, code, prompts, models, API spend, game tests or simulations.

## Result

[D-0384](../../docs/decisions/D-0384-plan-prisoner-orders-workforce-loans-and-a-unified-weekly-tr.md) proposes names Prisoners (held) and Thralls (workforce), separate Prisoner Orders/Contracts views, explicit pool-specific loans/competitions and a shared Training planner. Existing buildings supply capacity; one weekly program per person, selected known-skill drills plus character XP, held-only course, workforce induction. Programs report progress/blockers. Ordinary Morale/Terror/talent/level rules remain, not another fatigue/aging system.

Persistent acquisition checklist replaces per-order Pursue: shared quest-board/War Room setting, current next-board/budget principles, explicit future person constraints. Two request views share initial overall offer budget, avoiding silently doubling rewards. Required result flavor stays batched in existing weekly report. Normal commission forging/client stock direction retained.

## Verdict

The references support a coherent UI/control pattern. They do **not** establish that any proposed XP rate, capacity, deadline or reward will be balanced/fun. New names/menu programs/checklist semantics and split-area operation remain proposed for the designer. D-0383 records accepted role/flow/preference direction, D-0384 the detailed plan.

## Next

Show big-feature plan and stop for designer review. Then event discussion separately, main assignment UI mock, agreed implementation increments with CLI/GUI parity, fast balance and designer playtest. No proactive multi-agent pass or full sweep implied.
