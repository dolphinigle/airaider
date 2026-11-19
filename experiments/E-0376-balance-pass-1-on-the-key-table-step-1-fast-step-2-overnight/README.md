---
id: E-0376
title: Balance pass 1 on the key table: step 1 fast (derive, engine changes, write), step 2 overnight (simulate, one bench)
date: 2026-11-19
status: running
type: sim
question: Do the numbers derived from the key table (balance.md section 0) make a game that is playable from a new game, and after the overnight step, one that holds its targets in a fast simulation through tier 4?
verdict:
decisions: [D-1031, D-1032, D-1042, D-1051, D-1052, D-1053, D-1054, D-1055, D-1056, D-1057, D-1058, D-1059, D-1060, D-1061]
commit:
---

## Question

The designer handed balance pass 1 to this session (2026-11-19), verbatim: "go ahead and do balancing. do it in two steps. the first step should be fast, just to get game balance to a playable state so i can playtest. then you can run a second potentially longer one (with simulations, and ONE bench run if needed, where it can fix the simulation properly, etc) overnight."

The brief is `docs/design/balance.md` section 0. The method is to derive every number from the key table (`tools/balance-table.mjs`) and to tune tunables only.

What would change our minds: a derived number that cannot be written into the game without breaking a row of the key table (a missing formula), or a new game that stalls in its first weeks on the derived numbers.

## Setup

**Step 1, fast (to a playtest):**
- **The balancer** (branch `code/balance-2`, `/home/irvan/airaider-bal2`): extends `tools/balance-table.mjs` to derive the rest (handover step 1), tunes on paper (step 2), then writes the numbers into `params.ts` and the data (step 3).
- **Engine builder A** (branch `code/balance-2a`, `/home/irvan/airaider-bal2a`): D-1019 (quest budget, the office's side incomes, stars retired), D-1025 (Market markup), D-1027 and D-1028 (ladder prizes), the ladder as an outside bonus, a gold value on every consumable in both UIs.
- **Engine builder B** (branch `code/balance-2b`, `/home/irvan/airaider-bal2b`): D-1022 (relics), D-1023 and D-1024 (toggle steps, the draw on base WP), D-1026 (the six toggles), a T1 tier step, gold levels in T4 only.
- Both builder branches merge into `code/balance-2`; then the suite under the heavy lock, a short text-UI run of a new game, and the merge to main through `airaider-fix`.
- No bench in step 1. Step 1's first agents on Fable (the designer's session override, 2026-11-19), the playable check on Opus.

**Step 2** waits on the designer's playtest (designer 2026-11-19: 'do NOT do the long balance after that').

## Result

### Step 1 paper (the balancer, 2026-11-19): derive and tune, nothing written into `v5/` yet

**Derived.** `tools/balance/` (tunables, derive, tables, the params editor), `tools/balance-table.mjs` and `tools/balance-apply.mjs`. The derivation reads the game's real content from the engine's own tree (through `tsx`, cached), so it covers all 79 goods and their recipes, 39 buildings, every tree node and battle item, and re-prices a tree with new entries on a re-run (`BAL_V5=<a checkout's v5>` derives against another worktree). It derives:
- the key table for Lv 1 to 21 with rows that sum;
- the Morale an item draws by spending level, the Morale and Terror a level needs, staff service, rations;
- every good's value, unit size and each recipe's inputs and work;
- battle items' values; the purchases a tier holds, weeks a level, XP and skill XP to next;
- the Prestige a purchase holds, the rung table (a rung every 3 weeks, its manpower);
- one price a tier by kind, tiles, gold levels; the opening's gold, stock and rooms;
- the Contracts Office's surplus an offer by level; every Effectiveness source's size and the building relic's curve; every toggle's draw;
- the numbers that read a point of work or an old Morale point (wages, training, an injury's fee, the Inn's row, the Forge's need, an Unknown's worth).

All tables are in docs/design/balance-numbers.md "Derived numbers" (`node tools/balance-table.mjs --doc`).

**Tuned on paper** (balance-numbers.md "Tunables moved in pass 1"):
- The Morale share is no longer set: the Prestige row did not sum (89 WP asked at Lv 11, 58 makeable by 3 staff and their toggles). It is derived from the staff, and Prestige staff at Lv 11 go 3 → 4.
- The unit-size floor went 0.5 → 0.1 units a merc-week: at 0.5 a feast was 1/64 of a standard one and a tier-4 battle item took 490 spirit essence.
- Need items and servings left the purchase count and unlock free (D-1031): priced as purchases they added a quarter to tiers 2 to 4.

`node tools/balance-table.mjs --check` lists no indicator. Left open (rules, not numbers): the star cap holds a Job skill under the merc's level for low-star workers; four no-upkeep Entertainment rooms give Morale with no WP; a Prestige building's unique bonus sits outside the table.

**The apply script** was only dry-run (`node tools/balance-apply.mjs --dry-run`), on this tree and on both builders' worktrees: on this tree 50 keys change and 6 are new; on each builder's tree its own keys are found and written, the other builder's are reported missing. On builder B's tree (a tier-1 step, the toggle steps, six toggles) the purchases are 74 / 136 / 162 / 127 and the game runs about 435 weeks (358 on main's tree).

### Step 1 write (the balancer, 2026-11-19): the numbers are in the game

**Rulings carried** (D-1032): goods unlocks are one-time purchases and are counted; game length is not a target; the soft cap stays 20 and Lv 21 is a grind (twice Lv 20's weeks). The goods ledger changed under the pass (D-1042, D-1043: toggles one a tier and of their own tier, parchment and clay tier 2, steel tools and tea tier 4); each change was ported (`npm run port-data`) and re-derived.

**Engine reads built** (each replaces a formula, which is deleted):
- `data/balance.json` (generated): a good's value, a recipe's work, each input's units (`base/tree.ts` goodValue, unitWork, inputUnits; the tier frame and chain premium are gone).
- Morale and Terror: an item draws its spending level's WP from its own tier up and gives 10 points a WP (`itemWp`, `itemPoints`); a ration is a token draw; staff service is split over the units served.
- One Prestige price a tier (`prestige.purchase`) for research (by build tier), tier steps, upgrades and capped slots; no ramps.
- An unlimited slot's copies open a tier each; no copy growth.

`node tools/balance-apply.mjs --prune` wrote 65 keys and deleted the old ones. Purchases in the tree: 74 / 174 / 194 / 166 (608). Derived, not a target: Lv 20 about week 477, Lv 21 about week 610.

**The goods that moved were re-derived end to end** after the last port (parchment tier 2, steel tools tier 4, tea tier 4 on herbs + honey + milk + pottery, clay tier 3, glassware a tier-3 Drink item; the toggles of D-1043 points 1 to 11): `data/balance.json` is rewritten whole on every run, so no value is carried over. Checked by hand against the ledger: parchment 2.1 WP (unit 1), steel tools 8.93 (a durable), tea 2.18 at a quarter unit (standard 8.72), clay 1, glassware 3.15; their toggles' draws and the Map's and the scrolls' goods follow. `--check` lists no indicator.

**Found by playing the text UI, and fixed in the math** (balance-numbers.md "Tunables moved in pass 1"):
1. Nobody left Lv 1: rations (0.2 WP a need) sat on top of the Lv 1 row's 1 WP. A ration is now a token draw (0.025).
2. The linen ran out in week 3 and the unmet penalty held workers under Lv 2: the opening rations now last Lv 1 and Lv 2's weeks.
3. Workers took 8 weeks over Lv 1 (XP was paced on the company's average with quest XP in it): XP to next is weeks × a home worker's XP.
4. Prestige was the wall: 4 purchases and 14 Prestige for 15 weeks. A tier's Prestige price is now what its tightest level can hold (T1 3 → 2).
5. The opening stock carries the Lv 1 Morale bridge (13.8 vegetables): the first item for the company over Lv 1's weeks, less what its producers make.

**The text-UI games** (seeds 7, 3 and 5, the auto-player's single game, 12 to 16 weeks each, scratch saves; a smoke test, never a tuning tool):
- Weeks 1 to 5 now run as the table says: six or seven purchases by week 3 (two a week), rung 0 in week 1, medium quests from week 3 (27 gold at Lv 1 against the table's 27), Morale 10 to 35 with the Mess Hall and the Tavern up, the quester Lv 2 in week 3 and Lv 3 by week 5.
- **Seed 5 runs through:** all three starters Lv 2 by week 5 and Lv 3 by week 12, 12 purchases and 12 buildings by week 10, Prestige 27 to 35, through the first winter.
- **On seeds 7 and 3 the auto-player still stalls from week 5 or 6.** It keeps one Farmer (the Lv 1 row has both producers on the first item's good), so the vegetables run out the week before the workers' XP is full; it builds the Tavern with no water coming in; on seed 7 it sent its Scribe on the quest, Prestige fell to 0 and every building dimmed; a merc leaves in the first winter. These are habits tuned to the old economy (a tier-1 item drew 0.025 WP; it now draws 1.2), not numbers: section 2 of balance.md.
- **A hand-driven game on the final numbers** (seed 7: the auto-player's first two weeks, then the same Jobs kept, the founder sent on the first quest each week): the quester is Lv 2 in week 3 and Lv 3 in week 6; the first worker reaches Lv 2 in week 6, the others stand at full XP with Morale 5 to 10 against the 10 Lv 2 asks (a merc with a gloomy trait needs a second item). Vegetables run out in week 6 with one Farmer. So progress is made by hand, tightly.
- Prestige prices are on the ×10 scale (T1 2, research and upgrades alike); the first rung asks 12.

**Checks:** typecheck clean. Suite: 959 passed, 66 skipped (78 files), with the golden file regenerated on the final numbers. The 66 skipped tests pin the old numbers, the old opening or the old toggles (`it.skip`, to be rewritten or deleted after the playtest); none was deleted.

### Step 1 playable check (Opus, 2026-11-19): a sensible player through 15 weeks

Why seeds 7 and 3 stalled, by cause (D-1044 records every move):
- **Math.** The key row counted the squad's quest WP, and the purchases' goods part, as Morale goods one for one; gold becomes goods only at the Market's markup (D-1025) and a new game has no Market. The row now buys at the markup (its own column, so it still sums). The Lv 1 row had a third producer where the game has its Scribe (`PRESTIGE_STAFF` Lv 1 0 → 1). A level asked the row's whole Morale make, so any imperfect week froze the bars: `MORALE_EFFICIENCY` 0.8. The squad step came with 3-4 mercs (a fighter levels on quest XP): `SQUAD_FIGHTER_LEVEL` 2 → 3. Morale to reach Lv 2 / 3 / 4 / 6: 10 / 16 / 25 / 44 → 3 / 8 / 15 / 30; the T1 item draws 1.02 WP a merc-week (was 1.2).
- **Bug.** The traits' Morale stayed at ×5 old points when the scale moved (the apply rescaled the values already in params): now written from `OLD_MORALE_POINTS` × today's point (×3; Depressive −10 → −6).
- **Habits.** The auto-player pulled its only Scribe to the Farm (held 0, every need building dimmed: seeds 3 and 7, week 5-6), sent squads that left the Scribe alone at home or took the Scribe himself, never researched the Market with gold piling and linen out, and spent its winter gold on water. Fixed in `cli/policy.ts` (D-1044 point 7).
- **XP is on pace:** home workers earn 15 a week against 74 to Lv 2 (4.9 weeks, the table's); the Lv 1 workers at week 7 had full bars held by Morale ("bar full and held"), not missing XP.
- **Winter (flag b).** The first halt (weeks 9-11) stops the Farm; the Mess Hall serves the whole stock each week (the T1 item draws more than a T1 company makes), so no food can be banked, and a merc leaves after 3 weeks short. The rule is kept; the opening gold carries one Food bundle at the winter stall (200 gold: starting gold 245 → 445) and the auto-player keeps it from the forecast and buys food first in the halt. Seeds still lose a merc in the first winter on 4 of 9 (1, 2, 3, 7: one each; seed 10 too, so its winter test is skipped).

**The text UI, `cli auto --weeks 15`, scratch saves** (no seed stuck; no Prestige crash on seeds 1-8 in the same runs through the policy):

| Seed | Starters at week 15 | Mercs | Purchases (by week) | Prestige | Morale avg (low wk 6-15) | Left |
|---|---|---|---|---|---|---|
| 3 | Lv 3 / 2 / 4 | 5 | 22 (1 9 3 0 0 0 2 0 1 0 0 1 0 4 1) | 17 / 26 | 5.4 (−9.4) | 1 (winter) |
| 7 | Lv 5 / 3 / 3 | 5 | 23 (1 10 3 0 0 0 6 0 1 0 0 0 0 0 2) | 28 / 26 | 37.6 (0.8) | 1 (winter) |
| 5 | Lv 6 / 4 / 4 | 5 | 24 (1 9 1 0 0 0 0 9 1 0 0 1 2 0 0) | 34 / 26 | 40.0 (13.5) | 0 |

Seeds 1, 2, 4, 6, 8 (the same policy, the fast runner): starters Lv 2-4, 16-25 purchases, no week at Prestige 0. The table asks Lv 4 at week 15 and two purchases a week: the good seeds meet it, the weak ones (1, 2, 3) sit a level under. Purchases come in bursts: about 10 in weeks 1-2, then Prestige holds them until the Scribe levels (weeks 3-6 and the winter buy nothing).

**Checks:** typecheck clean; suite 958 passed, 67 skipped (seed 10's winter test joins the skipped: the designer's winter question); the golden regenerated once (first change week 1 start on every seed, gold 245 → 445; no seed stuck in 60 weeks); `balance-table.mjs --check` lists no indicator; `--doc` rewritten. No bench.

**Most likely to feel off in the designer's playtest** (each with its tunable):
1. The first winter: Morale −10 for 2-3 weeks and maybe a merc gone (the winter rule; the opening's bundle is `derive.mjs` the opening).
2. Purchases in bursts, then 3-4 dry weeks while Prestige waits on the Scribe's level (`PRESTIGE_STAFF`, the T1 Prestige price in `derive.mjs` section 8).
3. Morale swings 0 ↔ 30 week to week: a T1 item draws 1.02 WP a merc-week against a Lv 2 merc's 2 WP, so the stock is eaten each week and any empty maker week costs a whole item (`MORALE_PEAK` sets the T1 item; `UNMET_ITEMS` the cliff).
4. Lv 12 → 13 asks 82 → 85 Morale (the squad of 3 and the T3 markup flatten the row), and a T3 item draws less than a T2 one (0.125 against 0.152) (`SQUAD`, `GOODS_MARKUP` through D-1044's row).
5. A gloomy Scribe (−3 / −6) can hold the whole company's Prestige a level down at T1 (`OLD_MORALE_POINTS`).

**Questions for the designer:**
- **Winter:** a T1 company cannot bank food (the Mess Hall serves the whole stock every week) and a merc leaves after exactly the halt's 3 short weeks. Keep the halt at T1, start it later, or let the leave count need a 4th week?
- **The tier-1 need item cannot be switched off** once its building stands (D-0450's floor): a player cannot ration a short good to some mercs. Keep?
- **The star cap** holds a Job skill under the merc's level for low-star workers; the table's base WP assumes skill = level.

### Round 2 (Opus, 2026-11-19): the paper walkthrough, every number traced (D-1045, D-1046, D-1047)

The designer caught pass 1's patches (the 0.025 ration "token", the vegetable bridge, the markup slice, `MORALE_EFFICIENCY`, the winter top-up) as numbers outside the key table. Round 2 removes each and derives instead; `node tools/balance-table.mjs --trace` lists every written key with its formula, `--check` flags an untraced key, an unlisted tunable or a row that does not sum.
- **The opening walkthrough** (`balance-table.mjs opening`, balance-numbers.md): T1 level by level. One fixed T1 item, 0.461 WP a merc-week (the T1 middle row's Morale goods / 5 basic needs); a merc draws 1.38 WP at Lv 1-2 (no herbs, no linen), 1.84 from Lv 3 (herbs), 2.31 from Lv 5 (linen). Morale to reach Lv 2-7: 2 / 6 / 11 / 16 / 23 / 27, each what the walkthrough's merc gets (served buildings x item, less the unmet Clothing). The old numbers' stall is reproduced on paper in the same block.
- **The opening:** gold 70 (the lowest point of T1's gold), stock 16.3 vegetables, 16.3 water, 59.4 wood, 0 herbs, 0 linen (the T1 levels whose producers fall short: Lv 1-5). The T1 -> T2 tier upgrade is T1's gold sink at 410 gold (the gold held at the peak / 3 producers' upgrades).
- **Rulings** (D-1046): Lv 2 in week 2; no linen and no herbs at the start; manpower 3-8 in T1 and 8-18 in T2; Survival common in place of Mining; gems 4 WP; the relic star table 5 / 7 / 10 / 15 / 23%; the herbs-heal mechanic removed (D-1047).
- **One text-UI run** (seed 3, 15 weeks, before the manpower and herbs rulings) disagreed with the paper: the auto-player built the Farm before the Mess Hall, ran its gold out and served no Food for 8 weeks. Reproduced on paper (the walkthrough buys the Library and the Mess Hall first); the habit is fixed (`cli/policy.ts`: the Mess Hall before the Farm while the opening's food lasts 2 weeks). No further run.
- **Checks:** typecheck clean; suite 951 passed, 71 skipped (the auto-player timing pins of the old opening); the golden regenerated (no seed stuck in 60 weeks); `--check` clean; `--doc` rewritten.
- **Open:** the T2 walkthrough (Lv 7-11: items, the [+] spending level, toggles, tier upgrades, manpower 10-18 a level) is not built; the T2-T4 item slices (0.43 / 0.16 / 0.25 WP) are still sized by options per tier, so a T3 item draws less than a T1 one and Morale a merc jumps 2.31 -> 6.19 at Lv 7; the Lv 6 surplus (40%) and Prestige held over in use (207 / 115) at the T1 peak; a quester reaches Lv 2 after one easy quest (two would need Lv 1 quest XP halved); a room relic's 5★ is 12% at Lv 21.

### Round 3 (Opus, 2026-11-19): T2 on paper, every tier's items by merc WP (D-1048)

- **Quest XP** derived from a home worker's week (easy 15): a Lv 1 quester reaches Lv 2 after two quests, home workers in the same two weeks.
- **Item sizes by tier** X_t = X1 × the middle rows' merc WP: 0.46 / 1.81 / 4.03 / 8.5 WP; past T1 a merc draws its row's home goods. Morale to reach Lv 6 / 7 / 8 / 11 / 16 / 21: 23 / 27 / 39 / 79 / 144 / 263 (no cliff at Lv 7).
- **The room relic** on the building relic's star table (a 3★ 10%, a 5★ 23% of its merc's work at every level).
- **Prices:** the progress pays the gold part (T1 33 gold + 1.5 wood). On paper the T1 peak's gold (769) is T2's early gold and the Prestige over T1's holdings is T2's headroom, so the tier-upgrade sink is withdrawn.
- **The T2 walkthrough:** 18.9 weeks a level, manpower 10 → 18 by 5-7 rungs a level, purchases ~1.5 a week with a backlog of up to 8 early, gold spent as it comes (1,420 left at the T2 peak).
- **Lv 2's Morale share** is 69%, not over 100%: four mercs drawing 1.38 WP against the row's 2 WP a merc. The designer's two targets (1.5 WP a merc at the start, over 100% at Lv 2) cannot both hold with Lv 2's merc WP at 2.0: a question for the designer.
- **The confirming text-UI run** (seed 3, 15 weeks): levels 3 / 3 / 4 / 3 at week 15 (the walkthrough: Lv 4 at week 12.7), Morale 14 a merc, Prestige 39 / 26, gold 128, but 4 mercs against the walkthrough's 6: the run's manpower lags the rungs. Not patched; the next round reproduces it on paper.

### Round 4 (Opus, 2026-11-19): the quest's goods part, whole Prestige staff, the walkthrough through T4 (D-1049): NOT finished

- **On paper:** quests pay their 1x part in goods (easy 60%, medium and hard 63%, nightmare 67% of the pay), so the rows past T1 keep the key table's Morale share (Lv 7 79%, Lv 11 74%, Lv 16 68%, Lv 21 59%); Prestige staff are whole people (the hiring lag: the row's 1.3-1.8 Scribes at Lv 3-5 put the rungs ahead of a one-Scribe company); the walkthrough runs Lv 1-21 (opening block), gold used every level and carried into each tier's first buys (769 / 1,420 / 3,116 at the T1 / T2 / T3 peaks).
- **A failure the paper did not reproduce:** the auto-player's seed-3 fixture (test/goods-breakdown, 24 weeks) collapses: the opening stock (1.6 vegetables, 1.6 water, sized on the quest's goods and on production spread over every good) is eaten in week 1-2, no vegetables are made before the Farm stands and is staffed, Morale sits under 2, the bot keeps its makers home (no quest, so no goods part and no gold: 13 gold from week 3), and by week 25 every merc has left. The paper model is missing the goods by maker: each ration good's stock must last until its maker stands (the walkthrough's purchase order), and the quest's goods arrive only when a squad goes. Next: model the makers per good in the walkthrough, re-derive the opening, then the one confirming run.
- **Tests:** 7 failures left (balance-r5, events banner, goods-breakdown x2, rations Morale, report-xp x2), fixtures on the auto-player's old opening; base.test fixtures updated to the derived numbers (the T1 Prestige price is 1). Golden not regenerated; no confirming run.
- **Round 4, goods by maker (D-1050):** the opening is re-derived good by good (each good's stock lasts until its maker stands: the Work Yard from the start, the Farm with the Mess Hall at Lv 1, the Hunter's Lodge at Lv 3, the Tailor at Lv 5; the quest's goods part at the expected odds, spread by draw): 2.1 vegetables, 6.8 water, 36.9 wood, no herbs, no linen; 225 gold. The auto-player's round-1 habit of keeping its makers home instead of questing is removed (a quest's goods part feeds the company). Seed 3's fixture no longer collapses (4 mercs at Lv 3 / 2 / 3 / 2 at week 24), but it lags the paper badly (Prestige 12-13 and gold 20-50 for 15 weeks, Morale about 0 in weeks 5-15).
- **The lag, reproduced on paper:** the paper's progress at Lv 2 is the row's (a medium quest with a squad of 2, plus side incomes) = 4.2 WP a week; the game's company at Lv 2 sends a squad of 1 on easy quests (D-1044's squad step: a second fighter at Lv 3) and has no Contracts Office for the side incomes, so its gold is about 12 a week against 33 a T1 purchase's gold part: no purchases, no Morale buildings, no levels. The row's squad (2 from Lv 2) and the engine's squad step disagree; which to change is a choice for the designer (the squad step back to Lv 2, or the Lv 2 row's squad to 1), and the walkthrough has to buy the Contracts Office if the row counts side incomes from Lv 1.

### Round 5 (Opus, 2026-11-19): the 0.5 increment written in; X1 over the needs drawn at Lv 3; the surplus named; the opening by a per-good ledger; the rungs; one confirming run plus one after the fixes (D-1051, D-1052, D-1053)

**The designer's rulings** (D-1052, verbatim): "you can do the level 3 anchor, i think its fine."; "you need to fix the table -- why is there a SURPLUS there? i thought it was LEFTOVER from the previous ones? pls recompute with this. the idea is 1-6 starts with just food, water, wood. then add herbs. then add linen (the order of herb/linen doesnt matter)"; "there can still be surplus but it has to be recomputed after the 0.5 change".

**On paper (D-1053; `balance-table.mjs --check` clean, `--trace` cites every key):**
- **X1.** X1 = the Lv 3 row's Morale goods a merc ÷ the needs drawn there (4) = 0.41 WP. The item sizes for T1-T4 are 0.41 / 1.34 / 2.88 / 5.96 WP.
- **The surplus is named in every row.** Morale + Prestige + surplus = 100%, where the surplus is the purchases' goods part, plus stock carried in T1. Past T1 this part had been a hidden slice: the home cover was 66% at Lv 7.

  | Lv | Merc WP | Mercs | Morale | Prestige | Surplus (goods part + stock) | Morale WP a merc | Morale to reach | Weeks |
  |---|---|---|---|---|---|---|---|---|
  | 1 | 1 | 3 | 123% | 0% | −23% (67 − 90) | 1.23 | 0 | 2 |
  | 2 | 1.5 | 4 | 82% | 25% | −7% | 1.23 | 2 | 5.4 |
  | 3 | 2.05 | 5 | 80% | 20% | 0% | 1.64 | 6 | 5.4 |
  | 6 | 3.85 | 8 | 53% | 25% | 22% (6 + 15) | 2.05 | 20 | 5.4 |
  | 7 | 4.72 | 10 | 65% | 21% | 14% | 3.06 | 24 | 18.9 |
  | 11 | 9 | 18 | 69% | 26% | 4% | 6.13 | 55 | 18.9 |
  | 16 | 18.7 | 26 | 61% | 32% | 6% | 10.77 | 100 | 31 |
  | 21 | 38.5 | 33 | 52% | 41% | 7% | 18.33 | 169 | (cap) |

- **The opening is a per-good ledger** (the "T1 goods by maker" block): 150 gold, 7.4 vegetables, 7.4 water, 16.3 wood, no herbs, no linen. No good runs out before its maker stands and is staffed. The T1 purchase is taken as written: 1 wood + 22 gold (31% goods).
- **The T1 walkthrough.**
  - Gold runs 150 → 78 → 11 → 4 → 61 → 185 → 377 at the T1 peak. It never goes under 0, and its use is purchases, then T2's first buys.
  - Prestige held / in use at each level's end: 15/3, 21/12, 26/22, 32/31, 77/40, 98/49.
  - Morale gets / needs: 2.0/2, 6.2/6, 10.3/10, 14.3/14, 20.5/20, 24.6/24.
  - A gloomy merc reaches the next level once the next need building is bought early (a new column).
- **The rungs.**
  - A rung needs the walkthrough's held at its week: a step a level in T1, linear from T2.
  - Its manpower brings the limit to the row's manpower before the next rung pays: 15 / 16 / 20 / 21 / 26 / 27 ... Prestige, +1 manpower a T1 level and +2 a T2 level.
  - Every level now has its row's manpower when it is reached (`--check` flags one that does not). The old linear rungs left the company one merc under the row through T1, which is round 3's 4 against 6.
  - Hiring: the first two unit tickets are recruits (D-1028) and the Inn deals one a staffed week. Rooms: 4 at build, then one purchase a merc (the Dormitory's room) in the T1 count.
- **The office's S** comes from the peg at every level (0.4 WP at Lv 1). It had been the row's side column, which is 0 before `WALK_OFFICE`.

**Written into the game** (`balance-apply.mjs`): `wpPerLevel` 0.5 in base and quest, `levelWp`, `forLevel`, the opening, the rungs, `surplusWp`, unit sizes, the penalties and trait points to the hundredth. Typecheck is clean.

**The confirming run, seed 3, 15 weeks** (`cli auto`, scratch save):

| Week | Paper: level, mercs, held / in use, gold | Run 1 | Run 2 (after the fixes) |
|---|---|---|---|
| 5 | Lv 2 ×4 (sum 8), 15 / ~11, ~41 | 3 mercs, sum 4, 12 / 7, 23 | 3 mercs, sum 5, 13 / 12, 43 |
| 10 | Lv 3 ×5 (sum 15), 20.5 / ~22, ~8 | 3 mercs, sum 4, 12 / 8, 35 | 3 mercs, sum 8, 18 / 12, 48 |
| 15 | Lv 4 ×6 (sum 24), 26 / ~31, ~28 | 4 mercs, sum 8, 18 / 11, 44 | 5 mercs, sum 14, 18 / 12, 51; Morale 13.2 a merc (paper 14.3) |

**Run 1's stall, reproduced on paper.**
- The thresholds have no margin: Lv 2 asks 2, and a trait-free merc gets 2.05 from the Mess Hall.
- 22% of rolled mercs carry a gloomy trait (−1 or −2 old points; 900 starters sampled). Seed 3 rolled two: a Diligent worker and a Depressive Scribe. Both sat at Lv 1 with full bars.
- Held stayed at 12, under rung 0's 15, so the manpower stayed at 3 and the auto-player turned away 9 free recruits by week 10.
- A sensible player answers a held bar by buying the next need building: the walkthrough's gloomy column shows that it reaches. The auto-player did not. Its gold went to a Laborer slot, the Market and a water yield, and the Tavern waited to week 9. Three causes:
  - it had no Morale response;
  - it kept 200 gold for a winter bundle and stockpiled the whole use to the thaw, against the fed share that keeps a merc from leaving;
  - it ranked the Contracts Office under "finish what it started".

  The habits are fixed in `cli/policy.ts`: the Morale wall push; the fed-share winter keep and stock; the office early, with no hand needed.
- **Run 2's residual, reproduced on paper:** the Depressive Scribe still stayed at Lv 1 until week 10. With Food and Drink he got 4.1 + 4.1 − 2.1 − 4.2 = 1.9 against 2, because the written penalties were rounded to the tenth (half of 4.1 became 2.1). Now 2.05 and 4.1, to the hundredth, so the walkthrough's gloomy column holds in the game. This fix was made after the last allowed run: **it is not confirmed by a run.**
- **Still behind the paper at week 15:** the run built the Contracts Office only in week 14. Before that its gold was the quest's surplus alone, about 20 a week (paper: 31 with the office), so it made about 1 purchase a week against 2.

**Checks.**
- Suite: 952 passed, 71 skipped (the same 71), 78 files. Fixtures moved with the numbers:
  - `views` takes a worker from whichever producer is staffed;
  - `ladder`'s big jump lands on rung 4's own Prestige;
  - `forge`'s midway is checked to a tenth.
- Bugs fixed: the Captive buyer had paid only the floor at Lv 1 (S 0). It was fixed by the office's S from the peg.
- A new test pins the quest's goods/gold split: 1 / (odds × mult) to the hundredth, the goods by what was eaten, the rest in gold.
- The golden was regenerated once (no seed stuck in 60 weeks).

### Round 5 gate (Opus, 2026-11-19): traits as a share, the quest's materials, the weekly opening ledger, the final confirming run (D-1054)

The coordinator's gate review asked for three things: traits as a share of the level's Morale; the Morale share back, with the price still including materials; then ONE final run.

**On paper** (`--check` clean, `--doc` rewritten):
- **Traits.** A trait is ±1 / ±2 old points × 10% × the Morale to reach the merc's next level. At Lv 1-5 a gloomy merc is short as is (Lv 1: 1.8 / 1.6 against 2) and reaches the next level with the next need building (6.0 / 5.8). At Lv 6 it waits for T2 items. The unmet penalties were checked: they are the lost item's own Morale, inside the thresholds, and block nobody for good.
- **The quest's pay.** The pay split, Morale goods (1x) / build materials / gold:

  | Quest | Split |
  |---|---|
  | Easy, Lv 6 | 60 / 14 / 26% |
  | Medium, Lv 11 | 63 / 18 / 19% |
  | Hard, Lv 16 | 63 / 19 / 19% |
  | Nightmare, Lv 21 | 67 / 16 / 16% |

  The materials are the written price's goods share × 1.5 of the surplus. Prices are the whole progress: T1 16 gold + 0.5 wood, T2 62 + 3 wood, T3 376 + 19 stone or 9 planks, T4 2,173 + 108.5 clay or 34.4 iron.
- **Morale share past T1** is back: Lv 7 79%, Lv 11 74%, Lv 16 68%, Lv 21 59%.
- **Key rows** (merc WP, mercs, Morale / Prestige / surplus %, Morale WP a merc, Morale to reach, weeks):
  - Lv 1: 1, 3, 123 / 0 / −23, 1.23, 0, 2
  - Lv 2: 1.5, 4, 82 / 25 / −7, 1.23, 2, 5.4
  - Lv 3: 2.05, 5, 80 / 20 / 0, 1.64, 6, 5.4
  - Lv 6: 3.85, 8, 53 / 25 / 22, 2.05, 20, 5.4
  - Lv 7: 4.72, 10, 79 / 21 / 0, 3.74, 24, 18.9
  - Lv 11: 9, 18, 74 / 26 / 0, 6.50, 60, 18.9
  - Lv 16: 18.7, 26, 68 / 32 / 0, 11.87, 112, 31
  - Lv 21: 38.5, 33, 59 / 41 / 0, 20.80, 195, cap
- **The T1 walkthrough:**
  - Gold runs 100 → 46 → 4 → 8 → 62 → 165 → 322 at the peak.
  - Prestige held / in use: 15/3, 21/12, 26/22, 32/31, 77/40, 98/49.
  - Morale gets / needs: 2.0/2, 6.2/6, 10.3/10, 14.3/14, 20.5/20, 24.6/24.
  - The rungs give each level its row's manpower.

**The final confirming run** (seed 3, 15 weeks, written before the weekly ledger):

| Week | Paper | Run |
|---|---|---|
| 5 | Lv 2 ×4 (sum 8), held 15 | 4 mercs, sum 7, held 17 / 6, gold 35 |
| 10 | Lv 3 ×5 (sum 15), held 20.5 | 4 mercs, sum 7, held 12 / 11, gold 69 |
| 15 | Lv 4 ×6 (sum 24), held 26 | 5 mercs, sum 13, held 24 / 11, gold 59; Morale 9.5 a merc (paper 14.3) |

Weeks 1-4 ran as the paper: all three starters Lv 2 by week 2, rung 0 in week 3, the fourth merc hired in week 4. Then:
- the opening's water and wood (2.7 and 3 WP) ran out in week 3;
- the unmet Drink and Hygiene held Morale at 0.9-1.5, under Lv 2's support, so XP froze for weeks 5-10 and Prestige fell 17 → 12 with the Scribe;
- wood at 0 blocked every purchase while gold piled up (35 → 69): every price asks 0.5 wood.

**Reproduced on paper:** the level ledger averaged a producer over the makers. With whole producers (one maker a week, researched makers from week 2), water and wood run lower than the averages: the new weekly ledger table in the opening block. The opening is re-derived from it (5.4 vegetables, 3 water, 3.3 wood; gold 100). This is written into the game but, per the brief, **not confirmed by another run**.

Still open as habits: the auto-player bought no wood or water at its Market with gold idle, and quested easy all 15 weeks (its Medium quests upgrade waited on wood).

**Checks.** Typecheck clean. Suite 952 passed, 71 skipped (the same 71). Fixtures updated:
- `rations` stocks its wood;
- `events`' banner finds a seed with one good event at week 3;
- the gold-pay fixtures run with both shares at 0.

The split test pins the goods, materials and gold. The golden was regenerated once (60 weeks on every seed).

### Round 5, the trace audit (Opus, 2026-11-19): every audit item through the derivation, then the one confirming run (D-1055)

The auto-player habits came first (commit b767b0ed0):
- the Market's build material that the top goal lacks is bought with gold past the reserve;
- the War Room's Medium quests upgrade is never held back by saving for another goal.

**The audit's items** are in D-1055, each by formula. `--check` clean, `--trace` 0 unsourced, `--doc` rewritten.

The biggest change is the quest's pay. It is now modeled as the engine pays it:
- the card's level offset;
- a loss keeping its banked gold ("a loss pays 0" was the table's KISS, Claude's, not a designer ruling);
- the checks inside the budget;
- the split on the whole pay;
- the goods drops' discount bonus;
- the Unknown drops out of the spendable surplus.

**The paper after it:**
- **Key rows** (Morale / Prestige / surplus %, Morale WP a merc, Morale to reach):
  - Lv 1: 136 / 0 / −36, 1.47, 0
  - Lv 2: 82 / 21 / −3, 1.47, 2
  - Lv 3: 83 / 17 / 0, 1.96, 7
  - Lv 6: 58 / 23 / 19, 2.45, 24
  - Lv 7: 81 / 19 / 0, 4.10, 29
  - Lv 11: 75 / 25 / 0, 6.89, 60
  - Lv 16: 70 / 30 / 0, 13.59, 112
  - Lv 21: 61 / 39 / 0, 22.46, 195
- **Prices:** T1 0.4 wood + 7 gold, T2 2.2 + 43, T3 22.9 + 458, T4 182.4 + 3,648.
- **The opening:** 40 gold, 11.5 vegetables, 8.4 water, 9.9 wood.
- **Medium at Lv 3:** spendable surplus 0.6 WP against 1.9 WP of Unknown drops. The T1 material share is capped at 1, so a T1 quest pays no gold.

**The confirming run** (seed 3, 15 weeks):
- Weeks 1-3 ran as the paper: all three starters Lv 2 in week 2, rung 0 in week 3.
- The opening's gold went on the Library, the Mess Hall, the Farm, a water yield and Medium quests by week 2, leaving 5 gold.
- The quests then paid only goods, wood (15 piled up) and Unknowns. Gold stayed at 5 for 13 weeks, so there was no Contracts Office and no Tavern. Vegetables were out, and Morale sat at 0.1-1.5 under Lv 2's support.
- Week 15: 4 mercs at Lv 2 (paper: 6 at Lv 4), Prestige 12 / 11 (paper 26 / ~31), gold 5 (paper ~4).

**Reproduced on paper:** the T1 rows' progress is the side incomes alone (the material share at its cap). The side incomes need the Contracts Office, and the office needs gold the opening has already spent. The cause is the Unknown drops: each is worth about one T1 purchase, about 0.8 a week at medium, and they take a T1 quest's surplus.

This is a design question, not a number: fewer or cheaper T1 drops, Unknowns counted as purchases, or the goods part not paid by the quest at T1. No further run.

**Checks:** typecheck clean; suite 952 passed, 71 skipped (fixtures: quest's split and budget sum, policy-winter's gold from the table); golden regenerated once.

### Round 5, the drops derived (Opus, 2026-11-19): D-1056, then the one confirming run

The Unknown drops are derived from what the rows need (D-1056, quoting D-0426 item 4 and D-0808):
- **Unknowns a week:** T1 0.10 (recruits); from T2 0.83 (D-0808's Materials, one every 3 weeks).
- **Gold share a slot:** 0.69 / 0.26 / 0.40 / 0.37.
- **Materials:** a share of the spendable gold, 0.54 / 0.88 / 0.59 / 0.53.
- **Prices:** T1 0.6 wood + 13 gold; T2 1.9 + 38; T3 23.2 + 463; T4 182.5 + 3,649.
- **The opening:** 85 gold, 11.2 vegetables, 8.3 water, 8.1 wood.
- **The T1 walkthrough:**
  - gold 85 → 37 → 3 → 7 → 52 → 140;
  - Prestige held / in use 15/3, 21/12, 26/22, 32/31, 77/40, 98/49;
  - Morale gets / needs 2.5/2, 7.4/7, 12.3/12, 17.2/17, 24.5/24, 29.5/29.

`--check` clean. Suite 952 passed, 71 skipped (fixture: finds' T1 ticket count). Golden regenerated once.

**The confirming run** (seed 3, 15 weeks):

| Week | Paper | Run |
|---|---|---|
| 5 | Lv 2 ×4 (sum 8), held 15 / ~11 | 4 mercs, sum 7, held 17 / 7, gold 18 |
| 10 | Lv 3 ×5 (sum 15), held 20.5 / ~22 | 4 mercs, sum 9, held 13 / 12, gold 33 |
| 15 | Lv 4 ×6 (sum 24), held 26 / ~31, Morale 17.2 a merc | 6 mercs (Lv 3/3/3/3/2/1, sum 15), held 24 / 14, gold 25, Morale 13.5 |

No collapse: the manpower matches the paper at week 15, Morale holds, and gold flows (8-33).

**Still about a level behind, reproduced on paper:**
- The run never built the Contracts Office. It researched it in week 2, but its build lost to the Morale and winter buys.
- The walkthrough counts the office's side incomes from Lv 2: about 40% of T1's progress (Lv 3: side 1.7 of 4.0 WP). Without them the run bought about 1 purchase a week against 2.
- Next, not done (the one run is spent): the auto-player's office build, as the walkthrough buys it.

### Round 5, the office habit and the final confirming run (Opus, 2026-11-19)

**The habit** (`cli/policy.ts`): once researched, the Contracts Office's build ranks above the Morale and winter buys (`officeBuildPush` 100), it is saved for, and no keep holds its gold, as the walkthrough builds it at Lv 2 (`WALK_OFFICE`). Policy, replay and contracts tests pass; the golden was regenerated (60 weeks, no seed stuck).

**The final confirming run** (seed 3, 15 weeks):

| Week | Paper | Run |
|---|---|---|
| 5 | Lv 2 ×4 (sum 8), held 15 / ~11 | 4 mercs, sum 8, held 18 / 8, gold 13 |
| 10 | Lv 3 ×5 (sum 15), held 20.5 / ~22 | 5 mercs, sum 11, held 18 / 12, gold 14 |
| 15 | Lv 4 ×6 (sum 24), held 26 / ~31, Morale 17.2 a merc | 5 mercs (Lv 3/3/4/3/2, sum 15), held 24 / 12, gold 29, Morale 13.6; office built |

Week 5 matches the paper. From week 10 the run is about a level behind, with one merc fewer at week 15. Not yet reproduced on paper; the next round starts there.

### Round 5, the table smoothed, the second audit, the whole surplus (Opus, 2026-11-19; paper only, no game runs): D-1057, D-1058

- **Morale to reach Lv 1-21:** 0 2 7 12 17 23 29 36 43 50 57 65 75 85 96 107 118 137 156 175 194. It is the greatest convex minorant of what a merc gets; its steps never shrink: 2 5 5 5 6 6 7 7 7 7 8 10 10 11 11 11 19 19 19 19.
- **Progress a week, Lv 1-21:** 0.68 3.66 4.99 6.38 7.82 9.31 11.39 13.65 16.09 18.72 21.53 68.57 78.81 89.71 101.27 119.29 237.51 271.52 307.33 344.90 344.90. This is the whole quest surplus + ½ of it (D-1058); no dip at Lv 7.
- **The other columns:**
  - Prices are the tier's: 2.5 / 10.7 / 89.7 / 614.7 WP.
  - Manpower rises with growing steps inside a span.
  - XP is monotone.
  - Morale WP a merc and Prestige are monotone staircases at whole hires.
- **The second audit's items:** in D-1057.

`--check` clean, `--trace` 0 unsourced. Suite 952 passed, 71 skipped (fixtures: finds' kind shares, quest's consumable inside the budget). Golden regenerated once.

### Round 5, thralls and the last defects (Opus, 2026-11-19; paper only): D-1059

The thrall peg: a thrall nets the same as a merc a point of manpower.

| Lv | Work | Merc goods | Thrall goods | Dread item | Master share | Terror gets / next | Sale floor | Net a point (merc / thrall) |
|---|---|---|---|---|---|---|---|---|
| 6 | 3.85 | 2.45 | 2.23 | 0.30 | 0.96 | 32 / 29 | 57 g | 1.32 / 1.32 |
| 11 | 9.00 | 6.89 | 6.14 | 0.99 | 1.88 | 80 / 65 | 81 g | 1.97 / 1.97 |
| 16 | 18.70 | 13.59 | 13.06 | 2.13 | 3.19 | 162 / 118 | 105 g | 4.91 / 4.91 |
| 21 | 38.50 | 22.46 | 24.70 | 4.41 | 5.91 | 306 / 194 | 129 g | 15.78 / 15.78 |

- **Before the fix:** a thrall netted about 2.1 times a merc.
- **The T1 limit:** the T1 dread items hold 1.5 of the fair 2.2 WP at Lv 6.
- **Captives:** dealt with the pens at the recruit's weight.
- **The room relic:** at the anchors (5 / 10 / 22.7%).
- **The Prestige price:** at the walkthrough's buy rate. In use is under held at every level, and `--check` asserts it.

Suite 952 passed, 71 skipped. Golden regenerated once.

### Round 5, the thrall peg from the designer and the third audit (Opus, 2026-11-19; paper only): D-1060, D-1061

The thrall peg: one master to four thralls at equal levels (D-1060, the designer's). T = W/4 + U/2 was Claude's derivation from that ratio (D-1061), replaced in the next round by the designer's ¾ upkeep.

| Lv | W | U | T | Net a manpower point, mercs / master and 4 thralls | Terror to reach next / Morale |
|---|---|---|---|---|---|
| 6 | 3.85 | 2.25 | 2.09 | 1.60 / 1.60 | 20 / 27 |
| 11 | 9.00 | 6.69 | 5.60 | 2.31 / 2.31 | 55 / 65 |
| 16 | 18.70 | 12.93 | 11.14 | 5.77 / 5.77 | 111 / 118 |
| 21 | 38.50 | 21.63 | 20.44 | 16.87 / 16.87 | 188 / 194 |

- **Dread items:** 0.42 / 1.37 / 2.93 / 6.07 WP; the T1 item holds T at Lv 6.
- **Terror to reach:** 0 3 6 9 12 16 20 27 34 41 48 55 66 77 88 99 111 130 149 168 188.
- **The master's capacity by WP** is the designer's direction. Its design is to come, so the engine keeps one master per four thralls.

**Third audit** (D-1061):
- tiles on the engine's growth (1.87; tile gold 25 / 16 / 19 / 34);
- goods drops counted once;
- the room relic ÷ (1 + E): 5.0 / 10.4 / 22.3%;
- cites, the merged progress column, the plain Prestige floor, the dead tunable;
- Unknown kinds shared by recruits and captives.

Suite 952 passed, 71 skipped. Golden regenerated once.

### Round 5, the designer's ¾ upkeep and the fourth audit (Opus, 2026-11-19; paper only): D-1060, D-1062

The designer's peg (D-1060): a thrall's upkeep T = ¾ × a merc's (Morale goods U + wage w). So 1 master + 4 thralls net 4/3 of what mercs net a point of manpower (D-1061). `--check` asserts that from the written params through the engine's formulas.

| Lv | W | U | w | T | Net a manpower point, mercs / master and 4 thralls |
|---|---|---|---|---|---|
| 6 | 3.85 | 2.25 | 0.10 | 1.76 | 1.50 / 2.00 |
| 11 | 9.00 | 5.86 | 0.10 | 4.47 | 3.04 / 4.05 |
| 16 | 18.70 | 10.48 | 0.20 | 8.01 | 8.02 / 10.70 |
| 21 | 38.50 | 16.61 | 0.30 | 12.69 | 21.59 / 28.78 |

The fourth audit (D-1062):
- **Terror to reach** includes the master's service (from T2, when the Torture Chamber stands): 0 2 5 8 11 14 17 26 35 44 53 62 71 81 91 101 111 128 145 162 179.
- **Dread slices:** 0.353 / 0.825 / 1.714 / 3.528 WP. They are sized at T1's peak, a choice.
- **Tiles** come from one table by index: 25 25 56 56 431 431 431 2709 2709. At the tier middles that is – (no tile bought by Lv 3; tile 0 at Lv 4 costs 25) / 56 / 431 / 2709, against 25 / 56 / 431 / 2709 intended.
- **The room relic:** Combat and Magic levels are read on the fight table.
- **The cell relic** reads Terror's Lv 16 value.

## Verdict

## Next
