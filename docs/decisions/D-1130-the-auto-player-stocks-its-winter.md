---
id: D-1130
title: "The auto-player stocks its winter (balance.md R104): from the forecast a halted food's cover counts the halt's weeks fewer, it holds the whole use through the halt, buys what its gatherers will not make at the pre-winter price and keeps that gold; no game number moves"
status: accepted
date: 2026-11-27
decided-by: claude        # an auto-player habit (cli/policy.ts): how the sensible player plays; no engine rule or balance number changes
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

D-1128 (the paper balance pass, part 1) put the engine's calendar on the T1 ledger and showed, rule R104, that a player who stocks from the forecast meets the first winter with food to spare (8.5 vegetables at week 8, 2.1 after it), while no player can buy it whole (about 112 gold of winter vegetables against about 50 held). The auto-player stands for that sensible player (balance for competent players: fix dumb habits, never bend numbers round them), and it did not stock: on seeds 1-7 it met week 9 with 0.3-2.5 units of halted Food, went short 1-3 of the 3 halt weeks on every seed, and seed 2 (no Market, 86 gold at week 9) emptied by week 15 with about 200 gold idle; seed 7 emptied at week 38. D-1128 pinned `test/relations.test.ts`'s seed-2 fixture to the old opening because of it.

The habit it had (E-0376 round 5, D-0426) aimed at the fed share: stock a fifth of the use through the halt (`P.food.fedShare`, nobody fed leaves) and keep one T1 bundle's winter price. But the engine draws each merc's whole basket while the stock lasts, so a fed-share stock is eaten in the halt's first week and the mercs go unfed for the next two. D-1126's two habits (a ration a week further when Market Closed is rumoured; the winter keep spent on a short Food or Drink this week) stay as they are; this builds on them.

## Decision

One habit setting, `HABITS.winterStock` (true; false replays the habit before D-1130), in `v5/src/cli/policy.ts`. Each part is R104 read as a player's week, on the engine's own numbers (the mercs' ration draws, `nextHalt`, `P.calendar.forecastWeeks`, the stall's bundle `P.roster.marketStandingQty` at `stallGold` × `marketMult`); no new number.

1. **The stock to hold (`winterHold`).** From `HABITS.winterAhead` weeks before a halt, a Food or Drink ration good the halt stops gathering (the halt buildings' Food goods) holds the company's whole use through the halt's weeks still ahead, plus what the weeks before it eat over their making, × the existing `HABITS.winterMargin`. It replaces the fed share in `winterNeed`, so every reader of it moves with it: the make-until targets, the pinch (`foodPinch`), the gatherers' "low" test. A good the halt does not stop (water) is still made in winter; its own ration rules hold it.
2. **The hands (R104's rule: a hand goes to the maker whose goods hold the fewest weeks of draw, a halted good the halt's weeks fewer once the forecast names it).** In the staffing's ration ranking a halted good's cover is `rationWeeks − winterCut`, the halt's length from the forecast (0 in the halt); and while that good is short of its winter stock its maker's second hand ranks a step (1.5, Claude's rank offset beside the staffing's existing 0.5 steps; never under the old second hand's 86) below its first, so the autumn's spare hand goes to the Farm before a Morale or second Work Yard slot, while a Prestige hold (101) and a Drink good running out still come first.
3. **The stall, before the winter price (`winterLack`, `winterBundles`).** From the forecast, what the winter still lacks once the gatherers' making up to it counts (last week's making over its use, each week before the halt) is bought at the stall now, in whole bundles, this week's price (no ×2 before the halt).
4. **The gold kept (`winterKeep`).** From the forecast (and in the halt), the gold reserve holds the price of those bundles, in place of E-0376's one winter bundle: the food that keeps the company fed comes before every buy that leaves it unfed. Its own sources may spend it: the winter buy itself, the Market's research and build, a slot copy of the pinched good's maker, and a Dormitory room (as `keepsGoods` already lets a room through: a recruit is a hand every source needs). The candidates' gold test (`lack`) reads the same exemption, so those buys are not marked short of gold.
5. **The Market (research rank).** While the winter keep is owed, the Market's research ranks `HABITS.marketOutWant` whatever the gold idles (it waited on 15 weeks of wages before: seed 2 never researched it in time).
6. **No slot copy nobody fills (`slotsFilled`).** A slot copy is a pinch source only while the staffing fills every slot its Job has now: seed 5 bought the Farm's third and fourth Farmer slots in its first autumn with one Farmer (32 gold the winter's vegetables needed).

No game number, no engine rule and no balance key moves; `tools/balance/` and `docs/design/balance.md` are untouched.

### Before and after (the auto-player, seeds 1-7, 40 weeks)

The first winter (weeks 9-11): the halted Food in stock at week 9, the gold then, the halt's Food draw (the mercs' Food draw of halted goods over the 3 weeks, from the week's ration lines), the draw the stock left to cover (draw − stock), the halt weeks a merc went short of Food, mercs who left in weeks 9-14, and the company at week 40. Run with `npm run -s cli -- auto --weeks 40` on scratch saves (the week-40 column) and a replay of the same play for the stock columns (main at 1d6398295 before; this branch after).

| Seed | Stock wk 9 before → after | Gold wk 9 | Draw | Left to cover before → after | Short weeks | Left wk 9-14 | Week 40 before → after |
|---|---|---|---|---|---|---|---|
| 1 | 0.3 → 0.0 | 142 → 100 | 5.7 → 6.8 | 5.4 → 6.8 (5 bought in the halt both times) | 1 → 2 | 0 → 0 | 8 mercs, 124 g → 8 mercs, 183 g |
| 2 | 0.8 → 7.2 | 86 → 60 | 4.5 | 3.7 → 0 | 3 → 0 | 3 → 0 | empty week 15 → 6 mercs, 118 g |
| 3 | 0.3 → 3.0 | 97 → 88 | 6.0 | 5.7 → 3.0 | 3 → 2 | 1 → 0 | 5 mercs, 90 g → 8 mercs, 141 g |
| 4 | 2.5 → 2.8 | 44 → 84 | 4.5 → 5.7 | 2.0 → 2.9 | 2 → 2 | 0 → 0 | 6 mercs, 74 g → 8 mercs, 191 g |
| 5 | 1.0 → 1.3 | 72 → 100 | 5.7 | 4.7 → 4.4 | 3 → 3 | 0 → 0 | 8 mercs, 85 g → 8 mercs, 119 g |
| 6 | 0.7 → 5.5 | 43 → 49 | 4.5 → 4.3 | 3.8 → 0 | 3 → 0 | 2 → 0 | 4 mercs, −16 g → 6 mercs, 42 g |
| 7 | 0.5 → 4.9 | 75 → 45 | 4.5 → 5.7 | 4.0 → 0.8 | 3 → 1 | 0 → 0 | empty week 38 → 7 mercs, 190 g |

Over the three winters to week 40: mercs who left 11 → 1 (seed 6's second winter), halt weeks in which a merc got none of its Food 19 → 8 (summed over the seeds; before, seeds 2 and 7 stopped early).

Where it still falls short: seeds 1, 4 and 5 meet the first winter with under 3 units though they stock from week 5. Their 3-4 home hands are all ranked above the Farm's second hand (the Library's Prestige hold, a Drink good running out), and their 27-100 gold in weeks 5-8 never reaches a 75-gold bundle past the week's wages before the halt doubles it (seed 1 spent its week-7 gold on water at 1.7 units, under a week's draw). That is R104's own finding (the opening cannot buy its winter, it can only farm it), and nobody leaves: the short weeks are partial (a merc fed a fifth of its basket stays, `P.food.fedShare`). Seed 6's second winter starts at 0 vegetables after its Garden took a hand from week 14 (a Prestige building it built with no spare hand): a habit for whoever next looks at the auto-player's Prestige buildings, not the winter's.

## Sample for the designer

Seed 2, the real opening, from a replay of the auto-player (the scratch trace: one line a week after it resolves, the week, gold, mercs, then the stock; `*` a halt week; after the bar, the purchases the auto-player made in the week before). The CLI's top bar named it from week 5: `FORECAST: Winter in 4 weeks (weeks 9 to 11): no food is gathered then; stock Food now`.

Before (main):

```
w 4  g   32 m3 vege 3.5 wate 4.7 wood 3.8  | Farmer slot 2, Farmer slot 3, Farmer slot 4 (35 gold, one Farmer)
w 6  g   21 m3 vege 0.9 wate 2.4 wood 1.1  | Tavern Tier 2, research and build Bathhouse, research Garden
w 7  g    8 m3 vege 1.5 wate 1.2 wood 0.4  | build Garden
w 9* g   86 m4 vege 0.8 wate 0.0 wood 0.0
w10* g  133 m4 vege 0.0 wate 0.0 wood 0.0
w11* g  179 m4 vege 0.0 wate 0.0 wood 0.0
w13  g  208 m3 vege 0.0 wate 0.0 wood 0.0
w16  g  209 m0                              EMPTY
```

After (this branch):

```
w 4  g   63 m3 vege 3.5 wate 4.7 wood 5.4  | Farmer slot 2
w 5  g   65 m3 vege 3.2 wate 3.5 wood 3.2  | research and build Market, research and build Contracts Office
w 6  g   78 m3 vege 2.4 wate 2.4 wood 2.1  | research Garden, research Guild Hall
w 7  g   74 m3 vege 2.9 wate 1.2 wood 1.9  | No quest this week: everyone works
w 8  g   96 m4 vege 3.1 wate 0.6 wood 2.0  | hire Quin Vale, Dormitory Room 5
w 9* g   60 m4 vege 7.2 wate 0.0 wood 0.0  | Buy 5 vegetables for 75 gold; Mess Hall Tier 2
w10* g   55 m4 vege 7.4 wate 0.0 wood 0.0
w11* g   41 m4 vege 5.7 wate 0.0 wood 0.4
w12  g   73 m4 vege 5.5 wate 0.0 wood 1.5
...
week 40: 6 mercs, 118 gold
```

## Consequences

- `test/relations.test.ts`: D-1128's pin of the old opening stock is gone; the seed-2 fixture plays the real opening and its company lives, so its ties and m1's Relations rows are new (a kin, a couple by week 29).
- The WP golden (`test/wp-golden.json`) is regenerated: the first change on every seed is an End week snapshot of its first stocking weeks (`HABITS.winterAhead` 6 weeks before the halt: seed 1 week 4, 2-4 week 3, 5 week 5, 6 week 4: the Farm's empty slot copies not bought, the Farm's second hand); `wp-golden.test.ts`'s header names them; no seed stuck in 60 weeks.
- `test/policy-winter.test.ts`: D-0426's "the auto-player survives the first winter" (seeds 1-6 to week 12, nobody leaves over Food, the Farm stands) is back on; it fails on main (seed 2's m36 leaves over Food) and passes here. No other test moved (full suite: only the WP golden failed before its regeneration).
- `HABITS.winterStock: false` replays the habit before D-1130 (for a bench baseline or a comparison).
