---
id: E-0044
title: v5 balance round 9: D-0329 Market stock and premium tickets, D-0330 re-bench
date: 2026-11-03
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: "With D-0329 built (a small stock without a Trader, premium tickets with one) and D-0330 in (a Prestige shortfall dims step by step), does the 12-seed × 240-week exit bench still hold every balance.md §2 pass line, with gold no longer piling late and no longer the wall in over 60% of blocked weeks on any seed?"
verdict: "Partly: every pass line holds and gold never piles (longest 6 weeks), quests stay as hard (hard won 95-96%), but gold is the wall over 60% on 4 of 12 seeds (8b: 2); D-0330 alone already moves seeds 2-3 to 65-68%, and the bot almost never buys a premium ticket, so D-0329 params cannot fix it."
decisions: [D-0329, D-0330]           # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0043 round 8b's exit bench held every §2 pass line but one: gold was the wall in 73% (seed 1) and 63% (seed 7) of blocked weeks, and its playtests saw gold pile from week 20–32 with nothing big to buy, and the Trader swapped in and out to shop. D-0329 answers both (the designer: a small stock without a Trader; premium tickets at the Trader as the late gold sink). D-0330 (committed just before) makes a Prestige shortfall dim upgrades step by step instead of switching whole buildings off, which should read slightly easier. Both move balance, so the exit bench runs again.

Pass: every §2 line holds as in E-0043's "Round 8b" table, no gold pile over 10 weeks, gold the wall in at most 60% of blocked weeks on every seed, quest win rates near round 8b's (easy 99–100%, medium 95–97%, hard 93%), Morale-walled share still 10–40%. A line that breaks for a reason outside D-0329 is reported, not tuned around. Only D-0329's params are tuned (`P.roster.marketSmallWares`, `premiumPerTier`, `premiumRows`, `P.quest.premiumMarkup`).

## Setup

Build (uncommitted, on `afe0570c`): D-0329 in the engine (`restockMarket`, `wareOffer`, `canBuyWare`/`buyWare` in `v5/src/engine/roster/index.ts`; `Ware.needsTrader`, `premium`, `small`), both UIs (CLI market screen, GUI `Market.tsx`: what needs the Trader greyed with the engine's reason), the auto-player (`v5/src/cli/policy.ts`: the small stock bought with no Trader moved; the Trader staffed for a goods wall only when the small stock does not cover it; premium tickets only from gold past 15 weeks of wages plus the goal's gold, and only for what the base can house; a used good out of stock bought only past a gold-short goal's gold). Params as built: `P.roster.marketSmallWares` 2, `premiumPerTier` 1, `premiumRows` 2, `P.quest.premiumMarkup` 4.

Runs (from `v5/`, `npm run -s cli -- bench --seeds 6 --weeks 240 --from 1|7`, offline, no AI):
- `raw/bench-9a-s1-6.txt`: the first build (before the out-of-stock buy kept the goal's gold).
- `raw/bench-d0330only-s2-3.txt`: HEAD (D-0330 alone, D-0329 not built), seeds 2–3, from a scratch worktree, to split the two changes.
- `raw/bench-9b-probe-s2-3.txt`: the policy fix, seeds 2–3.
- `raw/bench-9b-s1-6.txt`, `raw/bench-9b-s7-12.txt`: the exit bench, final build.
- `raw/probe-market-s3.txt`: a scratch probe of seed 3 (premium and small-stock buys, gold spent, every 40 weeks).

## Result

**Exit bench** (12 seeds × 240 weeks, two runs of 6; final build `raw/bench-9b-*`):

| pass line (balance.md §2) | round 8b (E-0043, 12 seeds) | D-0330 alone (seeds 2–3) | round 9 (12 seeds) |
|---|---|---|---|
| no 3 no-progress weeks in a row | yes (longest 1) | yes (0) | yes (0) |
| under 1 in 10 without progress | yes (1 of 2,880) | yes (0) | yes (0 of 2,880) |
| no big drought over 8 | yes (3) | yes (2) | yes (2) |
| gap < 4 wk in 80% of wk 1–120 | yes (78–94% by seed) | yes (83, 93%) | yes (86–95% by seed) |
| fighters Morale-walled under half | yes (16–30%) | yes (17, 22%) | yes (18–33%) |
| Morale-walled 10–40% | yes (15%) | yes (15%) | yes (18% seeds 1–6, 15% seeds 7–12) |
| no currency the wall over 60% | **no on 2 of 12** (73, 63%; others 40–58%) | **no** (68, 65%; 8b had 58, 41%) | **no on 4 of 12** (seed 2 62%, 3 75%, 5 69%, 7 just over 60%; others 38–55%) |
| no pile over 10 weeks | yes (longest 8) | **no** (stock 12 on seed 3) | yes (longest 9: stock; gold at most 6) |
| growth to week 240 | yes | yes | yes |

- **Quests** (12 seeds): easy 730 taken, 99% won; medium 596, 92% / 96% (the two runs); hard 1,552, 95% / 96% (30 wipes, 35 failed checks). 8b: easy 774 99–100%, medium 658 95–97%, hard 1,434 93%. Hard is taken more and won a bit more (D-0330: a shortfall no longer switches a need off). Checks 4,997 at 48–51% mean odds, 14–19% under 20% (8b: 50–52%, 12–14%).
- **Gold piles** stay short: longest gold pile 0–6 weeks on every seed. The auto-player's gold never piles (it is spent on the goal list), unlike the hand playtests' 1,000–3,400 g.
- **The gold wall moved with D-0330 first.** At HEAD (D-0330 alone) seeds 2–3 read gold 68% and 65% against 8b's 58% and 41%: with fewer Prestige walls (Prestige 3–17% of blocked weeks), the late Tier 4 gold steps are what's left. The first D-0329 build raised it again (9a: 58–79%, 4 of 6 seeds over 60%). The small stock is open every week, so the bot bought a used good the base was out of about 110 g a week (seed 3: 12,556 g in 240 weeks on 114 small-stock buys). The policy now keeps a gold-short goal's gold for that buy (9b probe, seeds 2–3: 77 → 62%, 79 → 75%). Seed 1 went from 8b's 73% to 52%.
- **Premium tickets were bought almost never by the auto-player** (seed 3 probe: 0 in 240 weeks). Its gold seldom passes 15 weeks of wages plus the goal's gold, and its rooms and cells are full late. The params stay at the sketch: 2 small wares, 1 premium a tier, +2 rows, 4×. The bench gives no reading of them, which is left to a hand playtest.
- **The small stock is not small in count.** The standing goods (every T1 good, the build materials and need goods by tier) all sell in 5-unit bundles without a Trader: 26 of 34 wares on seed 7's week-40 GUI save (`test/screens/s18-market.png`). Only depth and the week's Unknowns need the Trader.
- Speed 92–97 s per 100 weeks.

## Verdict

D-0329 works as built. Gold no longer piles, the Trader chore is gone for small buys, and the full stall and premium tickets stay with the Trader. The game is no easier by the quest lines. The gold-wall line now fails on 4 of 12 seeds (8b: 2), and D-0329's params can't fix that. D-0330 moved it first (fewer Prestige walls leave the late Tier 4 gold steps), and the bot never reaches premium tickets. The next lever is outside D-0329: late Tier 4 gold costs, or a reading of the line once gold is the one currency that buys everything.

## Exit check (D-0323, after the bench)

- Fresh-eyes check: typecheck clean, 279/279 tests, vite build, GUI week/retreat/screens/art pass; text smoke seed 21 by hand to week 13 (small stock bought with no Trader, locked wares refused, Trader-away label, full stall and a premium bought with one); `auto --weeks 40` seed 33 clean.
- Fix: two rows up alone rolled the plain 1★ 74% of the time, so a premium was often the week's ware at twice the price (seed 33 week 41: premium ★ Lv 12 recruit 212 g beside a ★½ ware at 122 g). Now the premium floor is that roll plus `P.roster.premiumStarUp` 0.5 (capped 4½★): never 1★ (roster test asserts it). Not re-benched: the bot almost never buys premiums.

## Small stock cut to tier-1 goods (after the exit check)

The exit check's Market screenshot showed 25 of 32 rows buyable without a Trader, because every standing good sold in 5-unit bundles. That is not the designer's "SMALL amount of items". Now only tier-1 standing goods (wood, water, vegetables, flax, herbs, linen) sell without a Trader (`P.roster.marketSmallGoodTier` = 1). Planks, stone and the need goods need one. Test updated in `v5/test/roster.test.ts`; 279 tests pass.

Bench, seeds 1–6 × 240 weeks (`raw/bench-r9b-1-6.txt`): every pass line holds except gold as the wall over 60% on **seed 2 only** (67%; the others 38–55%, better than the full small stock). No 3 no-progress weeks in a row on any seed, and the longest pile is 9 weeks. Morale-walled 15%. Quests: easy 100%, medium 93%, hard 93%. Seed 4 waited 24 weeks for the goods to build its Infirmary, because the auto-player no longer buys planks without a Trader. Progress never stalled.

## Next

- A hand playtest to judge premium tickets (price 4×, +2 rows) where gold does pile.
- The Tier 4 gold cost (or the §2 currency line) for the gold wall, a designer call if it is the line.
- Whether "small stock" should also cap the standing goods' count (now every standing good sells at 5 without a Trader).
