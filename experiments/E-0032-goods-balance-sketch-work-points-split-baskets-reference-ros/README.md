---
id: E-0032
title: Goods balance sketch: work points, split baskets, reference roster
date: 2026-11-01
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can home work at rising skill levels feed every need tier on the reference path, and what rules must building tiers follow for it?
verdict: Yes if each need takes a fixed weekly quantity per merc split across the allowed goods (Song of Syx); one weekly unit per good per merc outgrows supply 4-6x.
decisions: [D-0302]
commit:
---

## Question

The designer asked for a goods-balance sketch before designing building tiers (2026-11-01: "you should sketch the balancing first. in particular goods balancing so everything works out at the end ... at level 1 mercs, you might only have enough \"workforce\" for getting a vegetables. but once they are leveling their skills / merc up, the output increase and hence you can do more. we want to sketch it so that when we design tiers we roughly know how"). It sizes the surplus loop of D-0300 ("the tiers run on surplus") against the level anchors (every need through tier 1/2/3/4 is enough for Lv 9/14/18/20). If supply can't reach demand at a smooth skill curve, the consumption model has to change before tiers are designed.

## Setup

Pen-and-paper Python, no AI: `model_a_every_good_full.py` and `model_b_split_basket.py` (python3). One unit: the **work point (WP)**, a week of a skill-1 worker. Assumptions (all Claude's, for tuning):
- A good's value is the WP to make it, inputs included: tier 1/2/3/4 goods 1/2/4/8 WP (each refine step roughly doubles).
- Goods per need per tier 1/4/3/3 (the ledger's shape).
- Worker output W(L) = 1 + 0.35 (L − 1), so 1 WP at skill 1 and 7.65 at 20, times a building multiplier 1.0/1.25/1.5/1.75 by tier (upgrades, toggles, relics in slots).
- Reference roster at each tier's exit: Lv 9/14/18/20 at weeks 30/90/170/240; mercs 6/9/12/15; captives 2/6/10/14; squad away 1/2/3 (D-0293). Home workers = mercs − squad + captives. Captives' upkeep is 2/3 of a merc's (D-0299).

## Result

**Model A: every allowed good consumed at full rate** (one weekly unit per good per merc, ~57 goods at full): supply/demand 0.66 → 0.26 → 0.20 → 0.16. Demand grows with the number of goods, so no smooth skill curve can keep up.

**Model B: a split basket** (each need takes Q = 0.5 units per merc per week, split across its allowed goods; more goods raise Morale, not volume; the basket's value rises as higher-tier goods enter):

| Tier | Exit Lv | Week | Mercs | Captives | Home | Basket value | Demand/merc | Demand | Supply | Ratio | Slack |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 9 | 30 | 6 | 2 | 7 | 1.00 | 3.0 | 22 | 27 | 1.21 | 5 |
| 2 | 14 | 90 | 9 | 6 | 13 | 1.80 | 5.4 | 70 | 90 | 1.28 | 20 |
| 3 | 18 | 170 | 12 | 10 | 19 | 2.62 | 7.9 | 147 | 198 | 1.35 | 51 |
| 4 | 20 | 240 | 15 | 14 | 26 | 4.09 | 12.3 | 299 | 348 | 1.17 | 49 |

The slack (about 20–25% of output) is what pays building costs and Prestige toggles. At the start (Lv 1, 3 mercs, squad 1, W = 1) only the needs Prestige has unlocked count: one or two needs, so two workers feed three mercs.

## Verdict

The surplus loop balances with a smooth skill curve only under split baskets: volume per need is fixed, variety raises Morale, and higher tiers raise the basket's value. Proposed as D-0302, with the rules for designing building tiers.

## Next

Design the building tiers against D-0302's rules; the balance pass (NOW item 11) replaces these placeholder numbers with tuned tables.
