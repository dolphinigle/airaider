---
id: D-1173
title: The captive route earns 90% of questing; a route factor on every request
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-29
decided-by: designer      # D-1103 points 680, 685, 686 (the 0.9 Claude's)
supersedes: []
amends: [D-1094, D-1099]
superseded-by:
evidence: []
sources: []
---

**The goal** (the designer, D-1103 point 680): the captive route is a viable alternative to questing. A company that never quests and lives on captives earns slightly less than a questing one, since it carries less risk (point 685). `ROUTE_SHARE` is 0.9 (Claude's number for "slightly less").

**The route's picture** (point 686): the Captive Market is staffed every week for its captive. Every captive is trained to its star cap (or the company's level) and sold to a request. 2-3★ captives carry the gold; the high-star ones are jackpots, kept as thralls or sold high. The star caps the training a captive can take: full speed to 4 levels a star plus 1.

**The paper's walk** (derive.mjs `lo.route`, at each tier's middle row):
- the Captive Market's star odds at its IR;
- each captive's ask at its cap, at the board's top difficulty (T2 medium, T3 hard, T4 nightmare);
- the Pit's Trainers (one, two from T3) take the best captives first;
- a request takes at least its lessons' weeks: one lesson a Trainer at a time, a week at least each;
- the surplus is the training WP x (mult x (1 + the Hall's E) - 1), less the Trafficker's week.

**What it found, at the old numbers:** about 15% of the quest's surplus at T2, about 110% at T3 and about 170% at T4. At T3-T4 the Hall's Effectiveness makes even a 1★ captive's low request pay well. This corrects D-1103 point 680's first walk, which took one ask level and left the Pit's free weeks idle.

**The fix:**
- The designer's multipliers 1.75 / 2 / 3 / 4 stay, keeping the difficulties' order.
- A route factor `P.broker.scale` multiplies every request's budget. It is read on the Hall's hardest open difficulty (Medium, Hard, Nightmare Requests, the tiers' tops) and solved so the route earns ROUTE_SHARE of the weekly quest's surplus: 1.99 / 0.94 / 0.61.
- T1 has no route: the Pit and the Hall open at T2.

Where: `tools/balance/derive.mjs` (`lo.route`, `lo.routeScale`), `writes.mjs` (`broker.scale`), `tunables.mjs` (`ROUTE_SHARE`); `contracts/broker.ts` (`brokerScale`, `requestMult`, `requestBudget`); the requests screen and the text UI show the multiplier as it pays.
