---
id: E-0376
title: Balance pass 1 on the key table: step 1 fast (derive, engine changes, write), step 2 overnight (simulate, one bench)
date: 2026-11-19
status: running
type: sim
question: Do the numbers derived from the key table (balance.md section 0) make a game that is playable from a new game, and after the overnight step, one that holds its targets in a fast simulation through tier 4?
verdict:
decisions: [D-1031, D-1032, D-1042]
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
- No bench in step 1. All agents on Fable (the designer's 2026-11-19 override in AGENTS.md).

**Step 2, overnight:** the fast simulation rebuilt on the key table (20+ rounds), combat odds against the one quest table, E-0372's open misses, at most one bench.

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

## Verdict

## Next
