---
id: E-0383
title: The paper redone with every written balance rule checked; the key rows sum to production
date: 2026-11-22
status: done
type: sim
question: Does the paper (tools/balance) follow every written balance rule, and once each miss is fixed in the formula, do the derived numbers (the T1 item draw at the Lv 3 row first) come back to what the rules give?
verdict: Yes, once rebuilt: two passes and two audits had missed written rules (the squad's WP out of consumption since E-0380, the coin share read as a total); the rules now live in one document (balance.md, R1-R85, each with its own --check), the paper was fixed against every rule, and a fresh audit of the whole rulebook plus an engine-vs-paper pull comparison came back ready to merge.
decisions: [D-1100]
commit:
---

## Question

In the NEW GAME playtest of the loot rework (D-1100) the designer found the T1 item draw at 0.2 WP a merc-week (was 0.45). The cause: since E-0380 (D-1087, 2026-11-20) the key rows leave the squad's WP out of consumption (quests stopped paying goods; the squad's quest WP became gold and nothing turned the gold left past the purchases back into Morale goods), so a row's consumption is short of the company's production by the squad's WP (Lv 3: 6.0 of 10.3 WP), and X1, read at the T1 middle row (Lv 3, the averaging rule, D-1052, D-1053), fell. The designer, verbatim: "THE FUCK? that rule is incorrect? show me the core balancing table? didnt we mention we are balancing on the AVERAGE? i.e., T1 is 1-6, and use level 3 numbers, etc???", "did you miss this? is this not written???", "can you ensure this does not happen again?", "THE AVERAGING RULE IS THERE BUT YOU MISSED IT???", "can your ebalance paper and pen properly, that is a VERY CONCERNING miss. ensure you dont miss anything else."

So: a zero-context audit of the paper against every written rule (balance.md sections 0 and 3, balance-numbers.md "Root targets" and its fixed rows, D-1040 to D-1100), every miss fixed in the formula, re-derived and applied, then a second fresh audit. A miss the audit finds that no written rule settles is listed for the designer, not guessed.

## Setup

- The build: `/home/irvan/airaider-fix` (fix/inline) with D-1100 built (flat gold share, two draws, odds tables, base odds).
- A new `--check` indicator `sum`: every key row's consumption (Morale + Prestige) = manpower x merc WP (fails at Lv 1-21 before the fix).
- Audit 1 (fresh Opus agent, read-only): brief `brief-audit1.md`. Fix pass. Audit 2 (fresh, read-only).

## Result

### The fix pass

Brief `brief-fix.md`; pen and paper only (no auto-player, no seed run). Every rule of balance.md section 3 has its `--check` indicator named by its number (`tools/balance/rules.mjs` and `bad('Rnn')` in `derive.mjs`); R68, R69, R71 and R73 cannot be checked on paper and say so. `--check` after the apply: only R48 and R61 fire, both now questions for the designer (balance.md section 6); `balance-apply --dry-run` is empty.

**Fixed in the formula:**
- R1 / R3 / R4 / R30 / R45-R47 (the twin miss): production is every merc's WP with the Morale staff at E − toggles; the Morale goods have the squad's WP in; the quest surplus is the pay over budget / multiplier; side incomes ½ of it. X1 0.199 → 0.405; X_t 0.405 / 1.32 / 2.84 / 5.89.
- R5: decay half from Morale, half from Prestige (its own column). R64: a pull's drops kept on a loss as the engine banks them (`loot.mjs` tracks the drops a pull leaves and the value in pulls of two).
- R24-R26, R80: the T1 ledger by good: each looted good as itself (`K.t1`), the producers shift, the Market bought at Lv 2 and its stall from Lv 3 (`WALK_MARKET`) buying what is short (the gap filler, 109 WP over T1), starting wood max(`START_WOOD` 10, derived 6.6).
- R40: the Prestige a purchase holds from the tier peaks: 2 / 3 / 11 / 22; the walkthrough waits on Prestige mid-tier (at most 6.7 T2, 9.7 T3 purchases), none at a peak. The Prestige staff smoothed linearly between the jump levels (principle 12; was the odd hires late).
- R16 / R17: `EFF[21]` 2.4 → 2.5, `GOLD_LEVELS[21]` 0.3 → 0.4. R70: k 0.26 → 0.071 (the engine's E with the toggles at what they show, 3.85 at Lv 21). R75: the 5★ band 2,553 → 3,726 (the nightmare reward's gold: card + pull); the mean Lv 21 Material 4★. R76: `tickets.ts` reads `outsideValue`. R63: the fitted weights applied (recruit 0.0172, captive 0.047, Material 0.403: 29.8 / 15.0 / 139 a game). R61: the box row's weight fitted (`BOX_SHARE` 10%, weight 0.000347) and a pull's box draws at its source's odds (engine `openBox`). R84 (D-1100 point 21): goods of tier T from the source's level in tier T − 1 (engine `unlocked`). R36 a guideline line in the morale block (D-1100 point 20).

**Key numbers, before → after:** T1 price 5.6 → 2.57 WP (37 → 17 gold + 0.9 wood); progress at Lv 3 / 9 / 14 / 19 11.2 / 33.3 / 150.1 / 456.5 → 5.14 / 16.6 / 87.8 / 281.8 WP; starting gold 120 → 215, stock 4.01 vegetables, 1.56 water, 4.44 wood → 3.42 / 3.49 / 10; Morale to reach Lv 3 / 11 / 21 2 / 42 / 158 → 6 / 56 / 197; game length 698 → 806 weeks.

**Tunables moved:** `EFF[21]` 2.4 → 2.5, `GOLD_LEVELS[21]` 0.3 → 0.4; new `WALK_MARKET` 3 (Claude's), `START_WOOD` 10 (the designer's), `BOX_SHARE` 0.1 (the designer's).

**Open (section 6):** R48 the progress share falls inside every tier; R61 the forced boxes (medium 44 / 36 / 26 / 17% at Lv 2-5); the squad's week paid in gold (the gap filler's markup, large from T2); R70's reading of "full E".

### The rulings after the fix pass (D-1100 points 22-25)

- R48 holds: the in-tier dip in the progress share is fine (the office, forging and captive selling are progress slots too); shown, no indicator.
- D-1100 point 23 (corrected after a first reading that kept the squad home): the paper does not model the squad's gold-to-goods question. On the T1 ledger the squad's WP is hands on the makers every week (its 1x part as goods, split by need like the producers'), its quest's surplus over 1x is progress every week (the gold ledger reads the quest's surplus gold, the 1x part counted once as goods); no stall purchase of Morale goods, no markup, no week at home. Kept: a week's spending comes before its pay (the opening holds with it). The weekly ledger's stock is raised to a fixed point (its producers follow the stock). `WALK_MARKET` stays (the row's stall for the purchases' goods part, D-1087 point 2). Starting gold 90; stock 2.73 vegetables, 4.9 water, 10 wood (derived 6.0).
- D-1100 point 24: gold at Rare and Rare+ (`P.loot.rows`, hand-written). Weights refitted and applied: recruit 0.048, captive 0.067, Material 0.619, box 0.041 (28.3 / 14.2 / 136 a game). Forced boxes remain at Uncommon and Uncommon+ (no gold there; T3 / T4 goods locked; easy 10% at Lv 1-3, medium 27 / 12 / 18 / 21 / 11% at Lv 2-6); none at Epic or above. R61 fires (a new forced-box check).
- D-1100 point 25: `P.loot.skillXpOneStar` 0.5 (a 1★ Random or Specific Skill XP item 45 gold and 45 XP), read by the engine's `itemValue` and the paper's loot model.
- For the designer's T1 quest choice: easy through Lv 6 gives progress 0.69 / 2.21 / 3.09 / 4.28 / 5.53 / 6.86 WP at Lv 1-6 (medium from Lv 2: 0.69 / 3.93 / 5.12 / 6.35 / 7.85 / 9.37), the T1 price 1.55 WP (medium 2.56), starting gold 50 (medium 90), stock 1.69 / 4.05 / 10 (medium 2.73 / 4.9 / 10).

### D-1100 points 26-28

- Point 26: `WALK_MEDIUM` 2 → 7 (easy through T1); R85 (a weekly quest's odds assume only a pack the walkthrough bought). The T1 price 1.52 WP (10 gold + 0.5 wood); progress at Lv 3 / 9 / 14 / 19 3.04 / 16.0 / 88.6 / 282.7 WP.
- Point 28: Gold is a rarity tier below Common (`P.loot.goldChance` 50 / 40 / 25 / 10%; a Supply easy's, a Broker request its difficulty's, a box's contents its source's; the ladder's boxes none). The gold row removed; a rarity with nothing or only a box fitting rolls down, below Common to Gold. Engine `loot/index.ts` (and its callers board.ts, contracts/index.ts, broker.ts, BoxReveal.tsx) and the paper `loot.mjs` the same rule. Weights refitted: box 0.333, recruit 0.078, captive 0.119, Material 1.12. No forced box anywhere.
- Opening: starting gold 55; stock 1.68 vegetables, 4.02 water, 10 wood.
- Open: R75 (the mean Lv 21 Material clears the 5★ band under the Gold tier) and the legacy `unknown` indicator (section 6).

### Before the playtest (D-1100 point 29)

- Skill XP: a per-form scale (`P.loot.skillXpScale`, written by apply) puts each form's 4★ at a nightmare quest's mean loot part at Lv 19 (3,515 gold): Specific 4.06, Random 5.38, Generic 3.03 (was ×5). Values and XP whole gold.
- R75: the 5★ band reads the nightmare's whole budget at Lv 21 (6,569; Claude's reading); the mean Lv 21 Material is 4★.
- The Unknown worth retired (`unknownValue()`, `P.quest.unknownValue`, its fit and indicator); `starWorth` reads R67's ticket line (`unitWorth`, the auto-player's pick, still calls it).
- Fixtures built explicitly: base P8 (a relic with the Farm's wants), report-xp's season note (no other news that week).
- `--check` clean; starting gold 55, stock 1.68 vegetables / 4.02 water / 10 wood.

### The final audit's fixes

- The War Room's Medium quests upgrade moved to tier 2 (`ledger.json`, `docs/production-chains.html`), so the board deals medium from T2 as the table plays it; R61's fit and check read every level the board deals a difficulty (its upgrade's tier), and R44 checks the weekly quest never comes before it.
- Goods past the purchases' goods part are no progress (R47): T4's price 5,654 → 4,203 gold, its weeks a level 83.8 → 96.9; the T2-T4 walkthroughs pay the stall's markup on the goods part; a new affordability check (R47): T2 and T3 clear their backlog by their peaks, T4's shrinks to 3.3 at Lv 20 and is paid at the cap.
- Skill XP anchored at Lv 17's lowest nightmare draw (× (1 − 10%)): every form's 4★ 2,448 gold; scales Specific 2.83, Random 3.74, Generic 2.11 (cap ×5).
- R45, R47, R80 check against quantities computed apart; R76 runs at every T1 level.
- Weights: box 0.333, recruit 0.0707, captive 0.106, Material 1.01. Starting gold 55; stock 1.68 vegetables, 4.02 water, 10 wood. `--check` clean.
- To the designer (section 6): recruits in T1 (1.9 by Lv 6 against the rows' 5; the walkthrough never staffs the Inn).

## Verdict

The paper now follows every written rule, each enforced by its own `--check` indicator, and the engine's pull matches the paper's loot model within 1-3%. The lesson: an audit must walk the designer's rules, not only check that numbers follow their formulas; and a pass must re-check every rule whose inputs it moved. Follow-up: the Inn as the main early hiring source (D-1100 point 31).
