---
id: E-0376
title: Balance pass 1 on the key table: step 1 fast (derive, engine changes, write), step 2 overnight (simulate, one bench)
date: 2026-11-19
status: running
type: sim
question: Do the numbers derived from the key table (balance.md section 0) make a game that is playable from a new game, and after the overnight step, one that holds its targets in a fast simulation through tier 4?
verdict:
decisions: [D-1031]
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

## Verdict

## Next
