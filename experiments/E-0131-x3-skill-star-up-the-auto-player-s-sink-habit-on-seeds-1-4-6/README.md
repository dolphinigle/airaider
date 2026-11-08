---
id: E-0131
title: X3 Skill Star-up: the auto-player's sink habit on seeds 1-4, 60 weeks
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Which gold-keeping habit lets the auto-player buy Skill Star-ups on every seed without slowing the base's progress?
verdict: Keep the top goal's gold except for a used skill at its star cap while the goal is not short of gold, and 2 weeks of wages; it buys 5-10 star-ups a seed and costs 0-2 Prestige rungs by week 60.
decisions: [D-0474]
commit:                   # the X3 commit (this record ships in it)
---

## Question

X3 (D-0474) builds Skill Star-up (D-0308, D-0468) and asks the auto-player to buy it as a gold and goods sink for its best-used skills. The acceptance is that 60-week auto-runs on seeds 1 to 4 buy star-ups; the habit must not starve the goal list (the base's progress) to do it.

## Setup

`npm run -s cli -- bench --seeds 4 --weeks 60` on the X3 tree (seeds 1-4, the spread profile, AI off), one run per habit variant of `starUpAct` (src/cli/policy.ts). All variants raise a used skill (its Job's skill or a battle skill) within `HABITS.starUpCapGap` 2 levels of its star cap, the cheapest step first, before the output boosts. The price is `P.starUp` (80 g ×1.6 a half star, 4 WP of the target tier's cost-rung goods ×1.6, the Library).

## Result

Prestige rungs paid by week 60 per seed, and star-ups bought:

| Variant (gold kept besides the reserve, ration base and pinch) | Star-ups (seeds 1-4) | Rungs by week 60 |
|---|---|---|
| none bought (baseline: top goal always + 6 weeks of wages) | 0 / 0 / 0 / 0 | 28 / 28 / 31 / 33 |
| top goal only while short of gold + 4 weeks | 10 / 15 / 5 / 8 | 21 / 21 / 27 / 30 |
| top goal always + 2 weeks | 0 / 7 / 6 / 8 | 28 / 30 / 31 / 32 |
| **chosen:** top goal always, except a skill at its cap while the goal is not short of gold; + 2 weeks | 5 / 10 / 6 / 8 | 28 / 26 / 31 / 33 |

Chosen variant, BT-012 section: gold on star-ups 448 / 1319 / 576 / 938 (2-5% of the gold spent at home), first week 37 / 31 / 39 / 17; targets mostly 1½★ (1★ common skills of Work Yard and Farm hands), a few 2★ and 2½★; starting roster alive at the end 2/3 on every seed (8/12 in the baseline too); dismissals 10 / 7 / 5 / 6 a run; deaths 1 / 2 / 1 / 1. Every pass line of balance.md §2 held in every variant.

## Verdict

The chosen habit meets the acceptance (every seed buys) at a small cost to the goal list. The price and the habit stay placeholders for the balancer (BT-012).

## Next

BT-012: the star-ups go mostly to workers' common skills; a fighter's battle skill first may matter more. Dismissals (5-10 a run) are the auto-player's recruit swaps, which D-0468 says should fall.
