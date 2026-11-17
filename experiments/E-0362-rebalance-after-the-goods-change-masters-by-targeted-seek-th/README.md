---
id: E-0362
title: Rebalance after the goods change: masters by targeted seek, the goods re-budget, the whole game's usual pass
date: 2026-11-17
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: After the goods build (D-0871 to D-0904, E-0361) and the Warden (D-0857, D-0902, E-0360), which habits and numbers bring the thralls' masters, salt and the upper Morale tiers, wood, home production and the Prestige ladder back to E-0357's shape, and does the whole game still pass its usual lines on both playstyles?
verdict: The new goods table is on budget on paper (no item, toggle or price off; one recipe, the meal from meat, costs more than the meal); the work was habits - the Thrall master planned from the first captive under the Warden cuts weeks with thralls unhandled 45 to 17 (default, 6 x 120) at level rungs (21/33 vs 22/34), salt stays unmade because the Market serves those tiers and a chain habit cost the ladder; hard's odds 63-70% stay above the window with 2.8 kept
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: code/rebalance-2026-11-17 (final habits at 4cb2f1fe0 + the hard-budget revert); baseline c0 = main c3aa8d1d3
---

## Question

The designer, 2026-11-17, verbatim: "Then next, implement the goods change, then a proper re-budgeting/rebalancing now that we've swapped gods around." and "for the rebudgeting/rebalance, while the main thing that changed were goods economy, it should do it for the game as usual". On the Warden's masters, verbatim: "shouldnt the "no intimidation" thing get solved with inn targeted search?"

E-0361 left: the default auto-player never makes salt (bread, cheese, bath salts, dye, roast out of reach); the thrall company Morale-walled 42% of 120 weeks (17% before); wood out more often (the thralls' ration, D-0903); home WP and rungs down (seed 1 x 60 261 against 350 WP; seed 1 x 120 35 rungs against 40); meat at 4 WP; five goods at the 0.5 work floor; decayed 17-62% of made. E-0360 left thralls with no Thrall master 14-28 weeks in 3 of 4 games, and winning over never firing. Balance for competent players: a failure a sensible human would not hit is a habit to fix in `policy.ts`, not a number to bend. What would change our minds: a habit fix a sensible player would make that costs the Prestige ladder on six seeds (then the trade-off is a number's); the upper Morale tiers still unreached with the chain planned (then a price is wrong).

## Setup

Worktree `/home/irvan/airaider-rebal`, branch `code/rebalance-2026-11-17` from main c3aa8d1d3. Baseline = the same bench on c3aa8d1d3 (detached worktree `/home/irvan/airaider-rebal-base`). AI off. Every bench under the machine's heavy lock, `--jobs 2`, each run on a frozen copy of the code (edits during a run do not leak in).

- Tuning rounds: `round.sh <label> [k=v,...]` (seeds 1-2 x 60 and seed 1 x 120, default and the thrall company `HABITS.thralls=many`); A/B runs `bisect.sh <label> <set>...` (seeds 1-2 x 60 per switch set); the confirmation `confirm.sh` / `confirm120.sh` (6 seeds x 120, seed 1 x 240, both playstyles). All write `raw/<label>-<seeds>-<weeks>.json/.txt` via `r.sh`.
- `sum.mjs raw/<run> ...`: one line per game and the medians (rungs, Morale-walled, mean Morale, hard's shown odds wk 41-60, gold, deaths, thralls/masters, weeks thralls went unhandled, decayed/made, home WP wk 1-60, ration weeks out, quests won); `manpower-sum.mjs` (E-0357's).
- Single-seed diagnostics: `masters-trace.ts` (thralls, masters, Intimidation hands, the Torture Chamber, the Inn's notice, met Intimidation recruits and their fate, captives over the win-over bar), `probe-tc.ts`, `cands.ts` (E-0357's), `salt-cands.ts` (production candidates), `tiers-sum.ts` (per need and dread, the first week each tier's goods were drawn), `staff.ts` (hands by building, Prestige sources), `wood.ts`, `decayby.ts` (E-0357's), `golden-first.ts`.
- Labels: b0 = main; r1-r8 tuning rounds; bi*, bj* A/B runs; c0 = main 6 x 120 (both styles) and 1 x 240; cA = the kept habits 6 x 120 and 1 x 240; cB = cA plus the chain habit (rejected); c3 = cA with hard 2.85 (reverted).
- **A bug of mine, caught and fixed:** from 82c790ba6 to 4cb2f1fe0 a `//` comment I put inside the research score's expression dropped `hands(...) + ladderPush(...) + forgeWant()` from every research score. Rounds r5-r8, bi*, bj*, c1 and the first c2 ran on it and are discarded; r1-r4, c0, cA, cB and c3 are clean.

## Result

### Paper budget of the new goods table (the designer: "it didnt do any paper balancing for the new goods?")

Done from the ported data and `P` alone, before any number moved, with E-0351's method: `paper-budget.ts` (E-0351's `budget.ts` on this tree: every need item, dread item and toggle against its tier's WP budget), `paper-marginal.ts` (what one more item adds in a full basket) and `paper-goods.ts` (new: every good's recipes under D-0894, the moved goods' yield and step prices against what a tile adds, the tier means). Full outputs: `paper-budget-out.txt`, `paper-goods-out.txt`, `paper-goods.md` (the per-good table in Markdown).

**1. Every good's recipe (D-0894: own work = the tier frame less that recipe's inputs, at least 0.5).** The goods the brief named:

| T | good | frame | value | recipe @ building | inputs | own work | recipe cost | value added a WP of work | note |
|---|---|---|---|---|---|---|---|---|---|
| 2 | mushrooms | 2 | 2 | gathered @ Hunter's Lodge | 0 | 2 | 2 | 1 | on the frame, as fish |
| 3 | meat | 4 | 4 | gathered @ Hunter's Lodge | 0 | 4 | 4 | 1 | on the frame (D-0893) |
| 3 | meat | 4 | 4 | vegetables @ Pasture | 1 | 3 | 4 | 1 | |
| 3 | meat | 4 | 4 | grain @ Pasture | 2 | 2 | 4 | 1 | |
| 3 | salt | 4 | 4 | stone @ Workshop | 2 | 2 | 4 | 1 | on the frame |
| 3 | clay | 4 | 4 | gathered @ Work Yard | 0 | 4 | 4 | 1 | on the frame |
| 3 | parchment | 4 | 4 | hides / flax @ Workshop | 2 / 1 | 2 / 3 | 4 | 1 | on the frame |
| 3 | bread | 4 | 6.5 | grain+salt @ Kitchen | 6 | 0.5 | 6.5 | 1 | floor |
| 3 | cheese | 4 | 6.5 | milk+salt @ Kitchen | 6 | 0.5 | 6.5 | 1 | floor |
| 3 | gloves | 4 | 7 | leather+wool @ Tailor | 6.5 | 0.5 | 7 | 1 | floor |
| 3 | meal | 4 | 5.5 | vegetables+mushrooms+fish @ Kitchen | 5 | 0.5 | 5.5 | 1 | floor |
| 3 | meal | 4 | 5.5 | vegetables+meat+fish, vegetables+meat+mushrooms | 7 | 0.5 | 7.5 | **-3** | **dearer than the good** |
| 4 | roast | 8 | 11.5 | meat+salt+herbs+mushrooms @ Kitchen | 11 | 0.5 | 11.5 | 1 | floor |
| 4 | fragrance | 8 | 16.5 | flowers+spirits+glassware @ Alchemy Lab | 16 | 0.5 | 16.5 | 1 | floor |

- **The floor is the rule, not the five goods.** 46 of the 75 goods sit at the 0.5 floor on every recipe (T1 1, T2 10, T3 19, T4 16: soap, boots, iron, steel, potion, beer, every essence ...). A crafted good of tier T from inputs of tier T and T-1 always passes its frame (bread: a tier-3 salt plus a tier-2 grain), so its value is its inputs plus 0.5. **Neither the frame nor the inputs is wrong**: the frame (1 / 2 / 4 / 8) prices raw and one-step goods, the floor marks assembly, and every price and draw reads `goodValue`, so nothing downstream is mispriced. Raising a tier would move a designer's Morale row; changing an input would undo a designer's recipe (D-0875, D-0877, D-0885, D-0888, D-0895). **No change.**
- **Meat at 4 WP is the tier-3 frame the designer asked for** (D-0893: "by increasing meat WP it automatically make it less effective"); the "about 2" was D-0892's, withdrawn. **No change.**
- **One real off-budget recipe: the meal from meat.** Since meat went to tier 3, the two meal recipes with meat cost 7.5 WP for a good worth 5.5: a tile on them destroys 2 WP a unit (added -3 a WP of work). The engine never picks them while mushrooms are in stock (D-0912 point 2: the cheapest recipe first), so the auto-player is not hurt; a player who paints one by hand loses goods. The fix is a recipe (drop meat from the meal, or let the meal take meat in place of fish only), the designer's: asked below. No data change.

**2. Every need item, dread item and toggle against its tier's budget (`P.morale.itemWp` 1 / 1.5 / 3.5 / 7).** Off budget: **none** (every row equals Q x dread factor x itemWp[tier] x the durable rate to 1e-9; all 66 output toggles return 2.00 WP for each WP they draw, as D-0639 sets). Including the new rows: Food T2 Mushrooms and T4 Roast, Hygiene T2 Bath oil, T3 Towels / Bath salts / Wash basins, T4 Perfume, Clothing T3 Gloves, Entertainment T3 Reading, T4 Painting, the Keep's T1 four basics, the Discipline's T1 Hauling wood, T3 Meat, T4 Roast reward.
- **The tier means moved, the budget did not:** the mean value of the consumed item goods (needs and dreads) is 1.10 / 2.68 / 5.95 / 13.75 (E-0351, before the goods build: 1.08 / 2.48 / 5.35 / 13.95). Tier 3 is 11% dearer (bread and cheese with salt, meat 4). Each item still draws its tier's WP, so total demand in WP is unchanged and a dearer good is drawn in fewer units (bread 0.081 a merc-week alone against tea 0.131).
- **Upper Morale is cheap in goods:** in a full basket one more tier-2 item adds 0.006 WP a merc-week for +2 Morale, tier 3 0.030 for +3, tier 4 0.055 for +4 (`paper-marginal.ts`); a full tier-4 basket of a need is 0.555 WP a merc-week. The price of a tier is its purchases (the need building's step, the maker's step and yield, the item's toggle), not its goods.
- **The thralls' five basics (D-0903):** a thrall draws 0.30 WP a week on each dread's tier 1: the Keep spreads it over water, vegetables, herbs and linen (0.075 each), the Discipline puts all of it on wood (0.30 wood, twice a merc's Hygiene wood; the Keep's tier-3 Yard bath alone draws 1.05 wood a thrall). Ten thralls haul 3 wood a week before any build: on budget by D-0299's rule, and the reason wood runs out in thrall-heavy games (E-0361). The data is the designer's (D-0877: "T1 discipline should consume wood"); the auto-player now counts it (below).

**3. Tile, slot, yield and building prices for the moved goods.** A tile takes at most 1 WP of work a week and every recipe at its cheapest adds exactly 1 WP of value per WP of work (D-0894's rule makes it so; the floor too: value = inputs + 0.5), so **every production tile pays back alike**; tile gold is by the building's tier (25 / 80 / 200 / 400 x 1.2 a tile, D-0554), not by the good. The yield that opens a moved good prices like any yield of its tier:

| good @ building | yield tier | yield node (Prestige / gold / goods WP) | tier steps to reach it (Prestige / gold / goods WP) | one tile adds a week | weeks of one tile to pay the yield node |
|---|---|---|---|---|---|
| salt @ Workshop | T3 | 4 / 200 / 6 | 9 / 650 / 18 | 1 WP | 26 |
| meat @ Pasture | T3 | 4 / 200 / 6 | 9 / 650 / 18 | 1 WP | 26 |
| meat @ Hunter's Lodge | T3 | 4 / 200 / 6 + 3 meat | 9 / 650 / 18 | 1 WP | 38 |
| parchment @ Workshop | T3 | 4 / 200 / 6 | 9 / 650 / 18 | 1 WP | 26 |
| mushrooms @ Hunter's Lodge | T2 | 2 / 60 / 1.5 + 3 mushrooms | 3 / 150 / 3 | 1 WP | 13.5 |
| clay @ Work Yard | T3 | 4 / 200 / 6 + 3 clay | 9 / 650 / 18 | 1 WP | 38 |
| peers: fish @ Lodge (T2), pottery, wool, iron ore, bread, cheese, gloves (T3), roast, fragrance (T4) | | the same per tier | | 1 WP | 13.5 / 26-38 / 78 |

- On par with their peers; a gathered good's yield costs its 3-unit seed on top (D-0305), so the Lodge's meat and the Work Yard's clay take 38 weeks of one tile against the Pasture's 26. **No price change.**
- What does stand out on paper is **salt's place in its chain**: to make bread the base needs the Mine (stone), the Workshop's two steps and the salt yield (13 Prestige, 850 gold, 24 WP), the Kitchen's two steps and the bread yield, and the Mess Hall's Bread toggle, while the Market sells the item goods from its tier 2 (E-0039 r5: "gold buys Morale without a production chain"). The bench below shows the default company buying that way.

**Before / after:** nothing on `docs/production-chains.html` or in the goods part of `P` moved; `npm run port-data` was not needed. The paper says the table is on budget; what is off is the habit side (the masters, below) and one recipe (the meat meal), which is the designer's.

### Item 1: the missing Thrall masters (the designer: "shouldnt the "no intimidation" thing get solved with inn targeted search?")

Yes, and it now is. The trace (`masters-trace.ts`, main, seed 2 default and seed 2 thrall company x 60) showed three habit gaps, not a number:

- **The notice waited on the Torture Chamber.** `mastersShort` returned false until the Chamber stood, so the Inn's Wanted notice never named Intimidation while the Warden was already breaking captives (seed 2: the first thrall at week 42, the Chamber at 43, a master hired at 44 only because the notice turned on then).
- **Intimidation hands were dismissed as the weakest.** Three Intimidation recruits hired in weeks 19-34 were dismissed for better recruits before any built Job used them (`keepScore` counted only built buildings' Jobs); in the thrall company a second master was dismissed a week after joining (one more master counted as "not the only one").
- **The thrall company's Chamber was never researched**: three Prestige-dimmed researches (Museum, Armory, the Contracts Office) counted as "finish what it started" (-45 each) from week 27, so the Chamber's research scored under the line and 4 thralls sat on no master to week 60; its rooms full, it also passed five Intimidation recruits (no room for one who is not "better").

The fix (habits, `policy.ts`; switches `HABITS.mastersAhead`, `innForMasters`, `buildableOnly`): thralls are "on the way" once the Captive Quarters, the Warden's place and a captive stand, or a thrall; from then the Thrall master's Job counts as the base's (the notice names Intimidation, the hand scores as the only one who can take it, each master the thralls need counts as needed), a room is bought for an Intimidation recruit while masters are short, the Inn is researched (95) while they are, the Chamber's research is wanted once a break is seated and is not held back by "finish what it started" while thralls stand, and that rule counts only researched buildings whose research is not dimmed.

| 6 x 120 | weeks with thralls unhandled (all six games) | per game | thralls at 60 / 120 (median) |
|---|---|---|---|
| default, main (c0) | 45 | 3 3 18 1 0 20 | 2 / 4 |
| default, the fix (cA) | **17** | 2 2 5 1 0 7 | 2 / 5 |
| thrall company, main | 280 | 56 25 27 70 46 56 | 4 / 9 |
| thrall company, the fix | 249 | 21 12 17 84 56 59 | 5 / 9 |

The default company's master gaps are gone (E-0360's 14-28-week gaps: now at most 7). The thrall company is better on three games and still short late on three (8-10 thralls on one master from week 90: its mercs held at `manyMercs` 8, the masters compete with the squad).

**Winning over never fired because of the manpower limit, by design** (`masters-trace.ts` counts it): on seed 1 default x 120 a pen captive beat the last three recruits' stars in 33 weeks, and in none of them was a Dormitory room free under the limit; the thrall company holds its mercs at 8. It fired once in cA's 6 x 120 (seed 5). A sensible player at the limit takes the free recruit stream (40-110 recruit Unknowns a game) over a Warden's locked weeks, so no habit change; it is a lever only if the designer wants it used (asked below).

### Item 2 on the bench: salt, Morale tiers, wood, home WP, decay

- **Salt is a price, not a dumb habit**, and the price is fine on paper (above). The default company reaches the tier-3 and tier-4 items by buying their goods at the Market's stall; making salt takes the Workshop's two steps and the yield first. I built the habit a planner would add (a wanted good's recipe inputs wanted too; the maker's tier step at 50, at 75 when the item is already open) and benched it on 6 x 120 against the same tree without it (cB against cA, after the bug fix): rungs 21/31 against 21/33, Morale-walled 22% against 16%, mean Morale at 120 28 against 36, one game stopped at week 60. Rejected and deleted. With the kept habits salt is made on 1 of 2 traced games (seed 1: the Workshop at tier 3, 1.7 salt by week 120, Food tier 3 drawn from week 70).
- **Every Morale tier is reached on the bench, slowly at tier 4** (`tiers-sum.ts`, first week each tier's goods were drawn, seeds 1 and 2 x 120, main then the fix): Hygiene T2 wk 34 / 34, T3 40 / 44; Food T2 never / 42, T3 109 / 70; Drink T3 90 / 83; Medicine T3 79 / -, T4 94 / 75; Clothing T4 94 / 84 (seed 1); seed 2 main Food T3 wk 33, the fix 64. Tier 4 shows from week 75-110. Worth reaching: on paper (above) a full tier costs under 0.6 WP a merc-week.
- **Wood:** the auto-player now counts the thralls' five basics in its ration plan (`HABITS.thrallRation`); weeks out of wood a game over 6 x 120: main 13 30 4 7 0 20, the fix 12 15 6 8 0 12 (median 7 -> 8; the thrall company 5 -> 2). Linen runs out late on thrall-heavy games (58 and 81 weeks on seed 4, both trees): its Tailor is unstaffed late.
- **Home production weeks 1-60 (WP):** main 255 349 266 296 381 228 (median 266), the fix 298 358 254 296 314 232 (296). E-0361's 261 against 350 (seed 1) is recipe noise between the trees (the Workshop's parchment recipe lost to games).
- **Goods decayed / home WP made**, weeks 1-60 and 61-120 (default): main 35/17 25/13 31/21 15/20 17/34 48/17%, the fix 35/28 19/10 33/11 15/20 25/33 49/27%. The thrall company's weeks 1-60 run 75-143% on three games (it makes little and holds quest goods); not a Morale wall.

### Item 3: the whole game, 6 x 120 and 1 x 240, both playstyles (main c0 against the kept habits cA)

Per game, seeds 1-6 x 120 (rungs at 60 / 120; Morale-walled share of all mercs; hard's shown odds wk 41-60; gold at 60 / 120; deaths):

| game | c0 default | cA default | c0 thrall company | cA thrall company |
|---|---|---|---|---|
| seed 1 | 24/35 · 17% · 70% · 1254/1498 · 0 | 21/40 · 14% · 64% · 3446/339 · 1 | 21/29 · 42% · 53% · 1919/855 · 0 | 23/29 · 30% · 79% · 1780/540 · 1 |
| seed 2 | 26/39 · 15% · 64% · 2795/3607 · 0 | 23/34 · 11% · 62% · 3028/4681 · 0 | 19/34 · 28% · 63% · 2891/7300 · 0 | 21/35 · 24% · 77% · 1669/3107 · 0 |
| seed 3 | 23/34 · 24% · 90% · 947/2500 · 1 | 24/35 · 14% · 82% · 2466/2076 · 0 | 19/33 · 29% · 78% · 1286/1763 · 0 | 14/31 · 30% · 87% · 1454/2936 · 2 |
| seed 4 | 20/31 · 24% · 50% · 3630/2852 · 1 | 20/31 · 23% · 50% · 3630/2536 · 1 | 17/25 · 22% · 65% · 3087/4807 · 0 | 15/28 · 28% · 45% · 1787/2808 · 0 |
| seed 5 | 19/34 · 10% · 58% · 3470/3853 · 1 | 19/28 · 18% · 92% · 2957/5031 · 2 | 17/29 · 29% · 96% · 1516/4633 · 0 | 17/28 · 29% · 96% · 2401/5404 · 0 |
| seed 6 | 22/31 · 20% · 76% · 1411/1040 · 1 | 22/33 · 16% · 68% · 1506/1668 · 0 | 21/33 · 28% · 75% · 1282/7551 · 0 | 16/28 · 38% · 94% · 2043/4701 · 0 |
| **median / mean** | **22/34** · 18% · 68% · 1411/2500 · 4 | **21/33** · 16% · 70% · 2957/2076 · 4 | **19/29** · 30% · 72% · 1516/4633 · 0 | **16/28** · 30% · 80% · 1780/2936 · 3 |

| | c0 default | cA default | c0 thrall company | cA thrall company |
|---|---|---|---|---|
| mean Morale at 60 / 120 (median) | 16.8 / 30.2 | 16.8 / 36.3 | 13.1 / 39.0 | 14.2 / 33.9 |
| hard's board odds wk 41-80 (E-0355/E-0357 window 50-62%) | 63.2% | 66.2% | 70.0% | 69.4% |
| quests taken / won: easy, medium, hard, nightmare | 95/97%, 237/93%, 338/93%, 50/84% | 73/99%, 241/94%, 364/93%, 41/90% | 70/100%, 223/92%, 354/94%, 72/88% | 80/100%, 205/94%, 382/92%, 47/85% |
| at the manpower limit wk 1-20 / 21-60 / 61-120 | 46 / 57 / 76% | 46 / 57 / 85% | 25 / 0 / 0% | 25 / 1 / 0% |
| the Forge: forges, met wk 61-120 (work vs need) | 113, 73% (2.7 vs 2.2) | 103, 73% (3.1 vs 2.2) | 103, 64% | 123, 56% |
| Contracts Office gold a week | 7.2 | 13 | 18.2 | 9.9 |
| gold held at the 91-120 band end (weeks of income) | 2500 (2.1) | 2076 (1.3) | 4633 (2.3) | 2936 (2.5) |
| Market plain Unknowns bought / seen wk 91-120 | 5/22 | 4/23 | 7/12 | 9/18 |
| gold a week on Market goods, wk 91-120 | 425 | 487 | 537 | 371 |
| broken into thralls / won over (6 games) | 32 / 0 | 34 / 1 | 57 / 0 | 60 / 0 |
| pass lines | all yes | all but "no pile over 10 wk" (seed 5: 12) | all yes | all yes |

Seed 1 x 240 (main's default against the fix, both playstyles of the fix; main's thrall-company 240 was not run, for machine time):

| | c0 default | cA default | cA thrall company |
|---|---|---|---|
| rungs at 60 / 120 / 240 | 24 / 35 / 52 | 21 / 40 / 57 | 23 / 29 / 42 |
| Morale-walled (fighters) | 13% (20%) | 11% (19%) | 23% (33%) |
| thralls / masters at 120, weeks unhandled | 6/2, 3 | 5/2, 7 | 8/2, 36 |
| Guild Vaults levels at 240 | 3 (2,850 gold) | 5 (7,913 gold) | 0 |
| idle gold after week 120 (over 2,000, goal not short of gold) | 43% of weeks | 70% of weeks | 35% |
| deaths / quests won | 0 / 225 of 240 | 1 / 224 of 239 | 2 / 214 of 232 |

- **Rungs:** level on the default (21/33 against 22/34; per game -3 to +5) and 1 down at 120 on the thrall company (16/28 against 19/29 at 60: seeds 3 and 6 lost 5 there). At 240 seed 1 ends 5 up. E-0361's "default rungs at 120 fell 40 -> 35" was one seed; on six, main reads 34 and the fix 33.
- **Morale walls:** the default company's walled share 16% (main 18%), in the 10-40% line on every game; the thrall company 30% on both trees (E-0361's 42% was its seed 1, now 30%).
- **Hard's shown odds** sit above E-0357's 50-62% window on both trees (wk 41-80 63-70%, wk 41-60 68-80%), drifted up since E-0357 (60.5%). A step to `enemyBudget.hard` 2.85 (c3, 6 x 120 default) read 67.5%, inside this tree's noise, so the number stays at 2.8. Deaths 0.6 per 100 weeks (E-0357 1.4-2.1).
- **The Forge:** `P.forge.need` holds (met 73% in weeks 61-120 on the default, E-0357's 74%). **Materials, the Market, the Vaults:** unchanged in shape; the Vaults are bought at 240 (5 levels), the first after week 120. **The late gold** is idle 70% of weeks after 120 on seed 1 (main 43%): the open late-sink question (BT-006, BT-008), not a new wall.
- **Research pacing:** Hard quests bought weeks 4-11 on both; Nightmare weeks 53-118 (main 50-106).

### Item 4: the unstaffed tile

`planTiles` checked the skill gate before the hands, so a gated tile on a building nobody works read "Needs : nobody here has it (best here 0)". It now idles for want of hands ("No hands"), the same state an ungated tile reaches with no work left (`v5/src/engine/base/tiles.ts`, one line; test in `test/tiles.test.ts`). No golden seed moved on it.

### Checks

- Typecheck clean. WP golden re-based (`golden-first.ts` against the old golden: first changes seed 1 week 39 end, 2 week 30 end, 3 week 46 end, 5 week 44 end, 6 week 44 done, the weeks a captive sits in the pens with the Warden's place open, where the masters habits act; seed 4 unchanged; none stuck). Full suite with the new golden: 927 of 927 (74 files).
- Text UI: `cli new --seed 7`, `cli auto --weeks 6`, then `cli do q1` by hand (the easy card picked: the board marks it and the plan line reads "Plan: Escort through the quarry"); it plays.


## Verdict

1. **Paper:** the goods table after D-0871 to D-0904 is on budget. Every need item, dread item and toggle draws its tier's WP; every recipe at its cheapest adds 1 WP a WP of work; the floor is where 46 of 75 crafted goods sit, by the cost-plus rule, so neither the frame nor the inputs of bread, cheese, gloves, roast and fragrance is wrong; meat at 4 WP is D-0893's; salt, mushrooms, clay and parchment sit on their frames, and their yields price like their tier's peers. One recipe is off: the meal from meat (7.5 WP of inputs for a 5.5 good). Nothing on the goods page moved.
2. **Masters (item 1):** a habit, fixed: the Thrall master is planned from the first captive under the Warden (the Wanted notice, keeping and housing the hands, the Inn and the Torture Chamber's research). The default company's unhandled weeks fell 45 -> 17 over 6 x 120 at level rungs; the thrall company only 280 -> 249.
3. **Salt (item 2):** a price the default company correctly skips, not a dumb habit: it buys the tier-3 goods at the Market, and a chain-planning habit cost 2 rungs and 6 points of Morale-walled share on 6 x 120. Rejected and deleted.
4. **The whole game (item 3):** the usual lines pass on both playstyles (one seed piles gold 12 weeks); rungs level on the default (21/33 against 22/34), 1-3 down on the thrall company; Morale-walled 16% / 30%; the Forge meets 73% of its forges late; deaths 0.6 per 100 weeks. Hard's shown odds stay above the 50-62% window (63-70%), with 2.8 kept (2.85 read the same).
5. **Item 4:** the unstaffed tile reads "No hands".

## Next

1. The thrall company's late masters (8-10 thralls on one master from week 90 on three of six games): its masters compete with the squad under `manyMercs` 8.
2. Hard's odds: a bigger step than 0.05 (3.0) on 6 x 120 if the designer wants them in the window; deaths are low (0.6 per 100 weeks) so there is room.
3. The late gold after week 120 (idle 70% of weeks on seed 1 x 240), BT-006 / BT-008.
4. The meal-from-meat recipe, and the Discipline's single tier-1 wood row, are the designer's.
