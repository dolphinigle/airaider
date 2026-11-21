---
id: E-0382
title: The loot and values rework, built and balanced on paper overnight
date: 2026-11-21
status: done
type: sim
question: Built to the specs (captives.md, relics.md, loot.md; D-1094 to D-1099), does the re-derived paper table sum with no indicator and every new number traced to a formula or a key-table row?
verdict: Yes: built to the specs and D-1094 to D-1099 points 1-27, the paper re-derived with an exact loot model, --check clean and the apply idempotent; a fresh auditor matched every recomputed row on its second pass.
decisions: [D-1094, D-1095, D-1096, D-1097, D-1098, D-1099]
commit: a3574f455
---

## Question

The designer settled the loot and values rework in concept (2026-11-20 and 21) and asked for it built and balanced overnight, verbatim: "go ahead and implement everything overnighta dn balance. REMEMBER TO BALANCE WITH MATH, DERIVE NOT GUESS. DO NTO FORGET THIS OTHERWISE THE NIGHT WORK IS WASTED." (D-1099 point 10). Done means: the engine follows the specs; `tools/balance-table.mjs --check` shows no indicator with the new loot, captive and relic rows in the table; a trace list gives every new number its formula; a fresh auditor recomputes it by hand. No benching (balance.md section 0).

## Setup

Branch `code/loot-build`, worktree `/home/irvan/airaider-loot`, cut from main 7926585cf. The coordinator (Claude, Opus) runs one Opus build agent at a time, in order:

1. The loot engine: the rarity draw, the loot table, the pull, item levels, the lootbox and its reveal, the War Room lean as row weight, the unlocks; quests pay half gold, half loot.
2. Captives (captives.md): the unit level as the top skill, the training formula, Obedience, the captive price, the Broker's Hall and its requests; the Inn's and the Captive Market's tickets with Effectiveness as increased rarity.
3. Relics (relics.md): a Material's value from its ticket, the Value quality, Craftsmanship from the Forger, relic requests.
4. The paper: the loot expectation, the fitted weights, the Prestige box rungs, the captive and relic numbers in `tools/balance`, applied.
5. A fresh audit of the trace list and the specs.

## Result

### Step 1: the loot engine (build agent 1, 2026-11-22)

Built to loot.md (marked built there): `v5/src/engine/loot/` (table.ts: the table parsed from `P.loot.rows`, the rarity odds, values; index.ts: the pull, boxes, granting), item values by level (`P.loot.itemLevel`, `P.loot.easyReward` written by balance-apply from the paper's `quest('easy', L)`), quests half gold half loot, Contracts Office requests half gold half loot (stamped when dealt), the War Room's ticked kinds as row leans, Prestige box rungs (`P.prestige.ladder.boxes`, between two ladder rungs), the gacha reveal (GUI `BoxReveal.tsx`; the text UI prints `*** A 3★ LOOTBOX OPENS ★★ *** ...`). The odds reproduce D-1098's exactly (test/loot.test.ts): easy 61.9 / 27.7 / 10.4%, medium 40.4 / 40.4 / 15.2 / 4.1%, hard 30.3 x3 / 8.1 / 1.0%, nightmare 24.2 x4 / 3.0 / 0.148%.

Placeholders for step 4 (the paper): `P.loot.leanWeight` (1), the box rungs' places and worths (100 / 300 / 800 / 1,500 / 3,000 gold at 1★ to 5★). The paper tools no longer read the removed drop params (`quest.slotKinds`, `quest.discount`, `quest.drops`, `quest.dropHalfStar`, `items.consumableDrop`, `inventory.gold` / `xp` / `tierWeight`); derive.mjs still models the old slots and needs its loot model; `tree-dump.mts` now dumps the parsed loot table and each difficulty's tier odds.

One sanity run, not a tuning input (`bench --quick` against main, seeds 1-2 x 60 then 1 x 120): no stall; seed 1's quest gold a week 63.1 -> 26.3 (60 wk) and 129.6 -> 86.7 (120 wk), rungs at 120 33 -> 29, consumables won 26 (Uncommon to Rare); seed 2 collapses to 0 mercs on both trees (main's own). The loot half pays mostly goods and items where the old slots paid mostly gold: the paper's job.

### Step 2: captives (build agent 2, 2026-11-22)

Built to captives.md sections 1 to 6 (marked built there, with every reading the build made under "Built"): the skill XP table (`skillXpTo`: w(L) x 10 x (WP(L) - WP(1)); Lv 6 36, 11 240, 16 620, 21 1,456), a unit's level as its top skill (character XP, the level-up click, the Level lesson and the Trainee Job gone), organic skill XP by the key table's weeks (`P.roster.levelWeeks`), a quest's XP to the skills it used, Obedience (`m.obedience`) as a captive's and a thrall's cap, ONE lesson rule at the Training Ground and the Training Pit (`base/training.ts`: one trainee, a Trainer each lesson, a second Trainer at tier 3, 10 XP a point of the Trainer's work at the taught skill, held to its level), the captive price (star line + held XP, the Market at half), the Broker's Hall (`contracts/broker.ts`: the War Room's ladder one place smaller, the slider, budget = ask XP x 1.75 / 2 / 3 / 4 x (1 + E), half gold half loot stamped, the rest of the captive in gold, stands its training weeks x 1.75, a 10-gold reroll, reward targeting at T2, deals only while the pens stand), the Inn's and the Captive Market's free ticket a staffed week with Effectiveness as increased rarity (`buildingTicketOdds`, no cap, read on the loot table's row; the buy step gone), the Contracts Office without the Captive buyer and the Broker Job (the Relic buyer left for step 3). Both UIs (the one requests screen `contracts`, the Pit's bench on the Pens, the Training Ground) and the auto-player (`lessonAct`, `pitAct`, `brokerAct`; the Pit's Trainer ranks 72 while requests are open). Data: production-chains.html and research-mock.html (the Broker's Hall under the Training Pit; Trainer slot 2 at T3), ported. Commits 38554c8f2, 6aeea7335 and the tests' commit. Tests 1009 pass, 71 skipped, typecheck clean; the WP golden regenerated (first changes seed 1 wk 14, 2 wk 48, 3-6 wk 3-6: the skill levels workers reach, the Broker's gold gone).

Placeholders for step 4 (the paper): `P.base.brokerW` (the Hall's toggles' W, the office's numbers for now), `P.roster.mercWp` and `P.roster.levelWeeks` (copies until `balance-apply` writes them: `tools/balance/writes.mjs` now does, and no longer writes the removed XP rows), `P.broker.reroll` (10, Claude's). derive.mjs still models the Inn's work and character XP internally; it runs (`balance-table.mjs --check`, `balance-apply --dry-run`).

One sanity run, not a tuning input (`bench --quick`, 2 seeds x 60): no error, no stall in the engine; seed 1 paid 7 rungs, 8 mercs at week 60; seed 2 collapses to 0 mercs (as on main); neither reached the Prison in 60 weeks, so the captive pillar did not play. A crafted save with the Hall and the Pit (15 weeks of the auto-player) trains Obedience, fills a request and moves the slider; with only 3-4 mercs the staffing pulls the Pit's Trainer back to the Work Yard.

### Step 3: relics (build agent 3, 2026-11-22)

Built to relics.md sections 1 to 8 (marked built there, every reading the build made under "Built"): a Material's value from its ticket (the loot budget, else an easy quest's loot half at the ticket's level) and the Value quality in whole stars on `P.relic.valueRows` (written by `tools/balance/writes.mjs` from the paper's `quest()`, the same source as `P.loot.easyReward`: the easy reward at Lv 1, 6, 11, 16 and the nightmare quest's gold half at Lv 21, [18, 113, 273, 865, 3191]); its qualities (1-2 found and the Skill quality the Forge used to add) and 0-2 traits from the ticket's roll, no level, no ladder; Craftsmanship = the Forger's skill level by the star cap ((L - 1) / 4, half stars down); the Type pick's 10% cut; the 5% extra quality; re-forging (`fr<n>`); the slot score as the average effective stars (a Value want reads the Value star); Value's x(1 + 3% a star) on a building relic, a room's or cell's Morale or Terror and the room relic's bonus; the price (the captive line + the value, the Market at half); the Broker's Hall's one relic request (`contracts/broker.ts`: the menu `hyt`/`hyd`/`hys`, fill `hy<n>`, pay x 1.25 / 1.5 / 2 / 2.5 x (1 + E), the row's part stamped half gold half loot, the rest at the sale) and its research opening from the Training Pit or the Forge (`anyParent`); the Contracts Office's Relic buyer gone; the Warehouse combine's value; the first relic prize. The Forge's need, bell curve, gold cost and forged Skill quality are gone (the Warden keeps the need table as `P.captives.resistance`). Both UIs (the Forge screen, the requests screen's relic request, Value chips and effective stars on every relic card; `test/gui/forge.mjs` rewritten) and the auto-player (`forgeAct`: the request's Material first, re-forge when a Forger is a star better; `relicRequestAct`: fill, set the menu to what is held, step down a stale request; sells keep what the request buys). Tests: `forge.test.ts` rewritten, `relic-request.test.ts` new, the rest to the new rules; the WP golden regenerated (first changes seed 1 wk 43, 3 wk 14, 4 wk 1, 5 wk 23, 6 wk 3: the Value want in a building's random wants shifts the deal stream).

Placeholders for step 4 (the paper): `P.relic.valueRows` (written, check it re-derives); the score's Effectiveness and the room and cell relics' Morale and Terror a point (`P.base.relicModByStar`, `P.morale.roomRelicPerPoint`, `cellRelicPerPoint`) now read the average score (0 to 5) where they were derived on the old sum; the relic supply against the slots; `P.relic.pickCut` 0.1, `extraQuality` 0.05, `valueBonus` 0.03 and `P.broker.relicMult` are the designer's. derive.mjs still models the old forge cost and Unknown worth for Materials (`forge.cost` is no longer written).

One sanity run, not a tuning input (`bench --quick`, seeds 1-2 x 60 then 1 x 120): no error, no engine stall; the Forge was never built on either seed in 120 weeks, so the relic pillar did not play (seed 2 collapses as on main). A crafted save (`test/gui/forge-save.ts`) drives it in the GUI (`test/gui/forge.mjs`: forge, re-forge, the relic request); the auto-player's forge and request steps are covered by `forge.test.ts` and `relic-request.test.ts`. The GUI check's phone-width test fails on the shell's top bar and rations panel (429 px at 420), not on the Forge or requests screens.

### Step 4: the paper (agent 4, 2026-11-22)

**`node tools/balance-table.mjs --check`: no indicator.** It leaves two open rules beside the three old ones: the recruit and captive tickets from inside lootboxes (below). Written with `balance-apply.mjs` (26 keys, then 17 on the second write). Tests: 1013 pass, 70 skipped, typecheck clean. The WP golden was regenerated: the first change on every seed is week 1 start, the derived starting gold and stock. No bench was run, not even the optional confirming one.

**The loot model** (`tools/balance/loot.mjs`). It reads the engine's own table (`P.loot.rows`, parsed by engine/loot/table.ts through tree-dump). It computes the expectation of a pull with a DP over (the non-gold draws made, the budget left). The ±10% variance is a 3-point Gauss-Legendre quadrature and the budget left sits on a 110-point log grid; box contents are their own gridded profiles (no gold or box row, the box's IR). There is no Monte Carlo in the tuning. As a check, not a tuning input, it was compared with 20,000 engine pulls (`loot-check.ts` here, run with `cd v5 && npx tsx ../experiments/E-0382-loot-and-values-build-and-paper-balance/loot-check.ts`: easy 90, medium 400, hard 2,000, nightmare 8,000 gold, a new game's unlocks). Gold, goods, in-kind value and lootbox counts agree within 1-2% at medium and above. At easy 90 the lootbox count is 0.36 on paper against 0.41 in the engine, a quadrature artifact: the Skill XP item's value sits exactly at that budget. The check found one bug in the model: a box profile took its parent's odds. It was fixed before the final derive. `derive.mjs` `quest()` now pays half the budget in gold and half as the pull, at the card's level, scaled by payF. Its surplus is the whole pay in value less the pack (D-1058). Its gold is the gold half plus the pull's gold less the pack. Its goods count at home value, and tickets and items count in kind. In `keyRow` the pull's goods pay the purchases' goods part first and the stall buys the rest. Things in kind are purchases paid in kind (treePer).

**Where loot sits in the key table:** it is a quest reward, inside the quest's budget. A pull pays 1.14 to 1.22 of its budget in value (goods 0.8, a lootbox 0.9). Of that value, gold is 15-29%, goods 48-59% and in-kind 12-37% (balance-numbers.md "quests"). The gold half and the opening: the starting gold re-derives to 125 (was 140), the lowest point of T1's gold, never under 0, and the gold at the T1 peak is 568. So the opening works with the quest paying about 57-65% of its budget in coin. The paper reproduces steps 1-3's fall in quest gold: the pull pays mostly goods and things. Lootboxes: 0.44 to 0.9 a week.

**Prices and time re-derived:** one price a tier is 59 / 246 / 1,621 / 9,295 gold (was 57 / 262 / 1,552 / 8,598). Weeks a level are 6.2 / 22.4 / 39.5 / 68.1 by tier, past Lv 3 (were 5.2 / 24.5 / 34.5 / 56.7). Lv 20 comes about week 539 and Lv 21 about week 676 (derived, not a target). The extra weeks come from the Material tickets, a large in-kind share at T3-T4 (they take the budget left), which lowers the tree's purchases a week. **The Forge and the Prison on paper:** the Prison stands from T2 (week 23) and the Forge from T3. T3 begins at Lv 12, about week 135 on the paper's timeline, so a 120-week run should not build the Forge: that is the paper's timeline, not an auto-player lag. The Prison belongs to the optional thrall company. The default auto-player plays without it (a habit, not a number).

**Trace list** (number, value, formula; blocks in balance-numbers.md "loot", "prices", "time", "prestige", "effectiveness", "misc"):

| Number | Value | Formula |
|---|---|---|
| `loot.ticketWeights.recruit` | 0.0001 (the floor) | fitted: w x target / count each pass. Target = the Lv 21 manpower 34 - 3 starters - the ladder's 20 recruits = 11 a game; count = sum over levels of weeks x (the weekly quest's pull x payF + the office's Supplies' easy pulls). The box contents alone give 19.1, so the weight falls to the floor (open rule) |
| `loot.ticketWeights.captive` | 0.0000228 | fitted to half the recruits loot deals (D-1099 point 11): 9.7 against 9.5; at the floor both rows are drawn only inside boxes, where their weights' ratio splits the tickets |
| `loot.ticketWeights.material` | 0.102 | fitted to 113.2 a game = the anchors' relics at the T3 and T4 peaks (non-housing buildings x BOUGHT x 1 + a room a merc x (n - 1): 60.6 + 67.6) - the ladder's 15 Materials; from the Forge's tier (T3) |
| `quest.unknownKinds` | 13.4 / 6.85 / 79.75 | each kind's share of the tickets loot deals a game |
| `prestige.ladder.boxes` | after 0, 6, 37, 97, 224; 1★ to 5★; 59 / 59 / 246 / 1,621 / 9,295 gold | a box of star s at the key table's star row (Lv 1 / 6 / 11 / 16 / 21, D-1097 point 20), after the last rung the paper pays by that level's reach, worth one purchase of that level's tier (the ladder prizes' peg) |
| `roster.ticketIrPerWp` | 0.26 | INN_IR_TOP 3 (designer, D-1099 point 15) / (BASE(21) 11 x the no-toggle Effectiveness at Lv 21, 1.05). IR 0 / 9 / 39 / 111 / 300% at Lv 1 / 6 / 11 / 16 / 21. The coordinator's 0.26 holds on this paper's b and E |
| `base.brokerW` | 1.5 / 3.8 / 11.3 / 15 | the office's rule (the building's own pay at 0 E): easy's (1.75 - 1) x the Pit's Trainers' base WP at the tier's middle level (1 Trainer, 2 from T3) |
| `broker.reroll` | 10 | the formality price: D-1066's tile base, 1 base WP x WP_TO_GOLD |
| `roster.mercWp`, `roster.levelWeeks` | the key table's Merc WP; weeks 1 / 2 / 4 / 6.19 x3 / 22.43 x5 / 39.48 x5 / 68.13 x3, 136.3 | the key table's rows (writes.mjs, unchanged method) |
| `base.relicModByStar` | 0.047 / 0.061 / 0.092 / 0.138 / 0.201 | the quadratic through the anchors' share / relics / (1 + valueBonus x the anchor relic's Value star). The Value star is the mean value of the Material the weekly quest deals at the anchor level (from T3), else the ladder relic's easy loot half, x 0.9 (one pick) x (1 + 0.1 x the Forge upgrades bought by its tier): 2★ / 3★ / 4★ at Lv 11 / 16 / 21. A matching relic's average score is its star, so the table reads the 0-5 score as it stands |
| `morale.roomRelicPerPoint`, `morale.cellRelicPerPoint` | 1.35, 1.06 | 5% of Lv 16's Morale (Terror) / its 3★ anchor / 1.09 (its Value bonus) |
| `relic.valueRows`, `loot.easyReward` | [18, 113, 273, 865, 3191]; unchanged | quest('easy', L) x 10 (the budget, not the pay: unchanged) |
| `relic.forgeUpgradeValue` | 0.1 | the designer's (D-1099 point 12), x the share of the Forge's upgrades running |
| `base.cost.*` | [[2, 39], [8.2, 164], [54, 1081], [309.8, 6197]] | progress / purchases a week at the tier's middle row; progress = S + the in-kind, with S from (1 - GS) S + (GS S - the pull's goods) x markup = the gold half + the pull's gold - the pack + side |
| `start.gold`, `start.stock` | 125; 4.01 veg, 1.58 water, 4.71 wood | the lowest point of T1's gold and each good's ledger (unchanged method, the new gold-in) |
| `prestige.ladder.rungs`, `quest.worldPerRung`, `contracts.surplusWp`, `base.goldBranch.baseGold`, `base.tile.autoGold`, `base.cost.slotCopy`, `prestige.purchase` | re-derived | unchanged methods on the new progress and weeks |
| The captive request budget | easy at Lv 6 / 11 / 16 / 21: 274 / 1,260 / 4,770 / 17,326 gold | 2 lessons x XP(L) / 10 x 1.75 x (1 + the row's E), XP(L) = w(L) x 10 x (WP(L) - 1) |
| The captive pillar's place | a Trainer-week's surplus 2.6 / 13 / 50 / 180 WP against a quester-week's 7.6 / 18 / 52 / 120 | (budget - ask) / (weeks x Trainers) against the weekly quest's expected surplus / its squad |

**Flags for the designer** (numbers with no formula, or a rule the table cannot fix):
1. **The lean weight** (`P.loot.leanWeight` 1): a lean moves value between rows, not WP, so the table cannot derive it. The designer's target.
2. **The box contents' ticket floor:** about 19 recruit tickets a game come from inside lootboxes against the 11 the rows need, so the recruit and captive rows' own weights fall to about 0 and their tickets come almost only from boxes. A box has no gold row (Claude's reading), so above Uncommon+ a ticket fills wherever no item fits. Fix options: a gold row inside a box, or accept the extra (sold at the Market).
3. **The captive ruling's reading:** "half of mercs" read as half the recruit tickets loot deals; the ladder's own 18 captive prizes are its outside bonus. The other reading (half of all 31 recruits, less the ladder's captives) would leave the loot almost no captives.
4. **The Broker's Hall's double Effectiveness:** the budget multiplies the ask's training WP, which already holds the Pit's Effectiveness, by (1 + the Hall's). A Trainer-week pays 1.5x a quester-week at Lv 21 and 0.34x at Lv 6. A quest has one Effectiveness (the War Room's).
5. **The relic slots in T2:** the split asks one 1★ relic per building by Lv 11, but the Forge stands only from T3. T2's relics are the ladder's (1 in T1, 3 in T2), far under the slots (38 non-housing buildings x 0.8).
6. **Retire** `QUEST_MATERIAL_CAP`, `QUEST_DISCOUNT`, `MATERIAL_WEEKS` (the derivation no longer reads them).

### Step 4, round 2 (agent 4, 2026-11-22): the designer's answers (D-1099 points 16 to 20)

**`--check`: no indicator.** The two box-floor open rules are gone. Tests: 1017 pass, 70 skipped; typecheck clean. The WP golden was regenerated (starting gold 125 -> 140 and the new splits from week 1). No bench was run. The engine check (`loot-check.ts`, gold inside boxes) agrees with the paper within 1-2% at medium and above; at easy 90 the gap is the threshold artifact noted in round 1.

**Built:**
- Point 16: a quest card's gold part `P.loot.questGold` by difficulty and the card's tier (quest/board.ts `fillRewards`); requests keep half. `outsideValue` is the easy card's loot part.
- Point 17: a lean multiplies its row's weight. `P.loot.leanMult` 3; the War Room's tier-4 node "Super lean" (shown as Spymaster, docs/production-chains.html, ported) gives `superLeanMult` 5 (`quest leanMult`). The auto-player buys it once a kind is ticked, under the board's own upgrades.
- Point 18: no change: both Effectivenesses count.
- Point 19: `P.base.buildTier.Forge` 2.
- Point 20: a box's pull draws the gold row (engine/loot and loot.mjs).
- Retired `QUEST_MATERIAL_CAP`, `QUEST_DISCOUNT`, `MATERIAL_WEEKS`; added the designer's `COIN_SHARE`.

**New trace rows:**

| Number | Value | Formula |
|---|---|---|
| `loot.questGold` easy / medium / hard / nightmare by tier | [0.436, 0.511, 0.527, 0.53] / [0.356, 0.42, 0.44, 0.455] / [0.348, 0.348, 0.348, 0.318] / [0.174 x4] | s = (COIN_SHARE - g) / (1 - g), iterated, g = the pull's gold / its budget at (1 - s) x the budget (the loot model), at each tier's middle row the difficulty is packed at (an earlier tier takes its first). One split a difficulty missed T1 by 4 points (the pull's gold share falls as budgets grow), hence one a tier. The coin lands at 60 / 50 / 40% at the middles and drifts off them (easy 80% at Lv 1, medium 55% at Lv 6) |
| `loot.ticketWeights` | recruit 0.00235, captive 0.00405, Material 0.0992 | the round-1 fit. Recruits 34 - 3 - the ladder's 22 = 9 (8.9 dealt); captives half the recruits dealt (4.4); Materials 140.4 = the anchor relics at the T2 / T3 / T4 peaks (31.2 / 60.6 / 67.6) - the ladder's 19, from the Forge's tier T2 (140.3 dealt) |
| `loot.leanMult`, `superLeanMult` | 3, 5 | the designer's (D-1099 point 17); the paper's player leans nothing (value-neutral) |
| `prestige.ladder.boxes` | after 0 / 6 / 39 / 101 / 240; 61 / 61 / 246 / 1,703 / 10,107 gold | as round 1, on the new rungs and prices |
| `base.cost.*` (one price a tier) | 61 / 246 / 1,703 / 10,107 gold | as round 1; the coin splits change the gold/goods/in-kind mix of progress |
| `start.gold` | 140 | the lowest point of T1's gold (the quest pays 60-80% coin in T1) |
| `roster.levelWeeks` | 6.3 / 23.5 / 41.1 / 75.3 by tier past Lv 3 | as round 1; Lv 21 about week 725 (derived) |
| T2 relic supply (flag 5) | loot 27.5 + ladder 3 Materials against 31.2 anchor relics | the Forge at T2: flag 5 resolved |

**Flags left:** the captive reading (half the recruits loot deals, as the coordinator kept). The coin drifts between the tier middles: easy 80% at Lv 1, medium 55% at Lv 6, because the pull's gold share is not constant in a tier; one split a tier is the table's grain.

### Step 4, round 3 (agent 4, 2026-11-22): the audit's mechanical findings

**`--check`:** two indicators, both new and only reported, not retuned. They are the Material supply against the relic slots by tier, and the Material fit's method is the designer's: T3 44.2 (loot 38.2 + ladder 6) against 60.6; T4 85.4 (75.4 + 10) against 67.6; T2 within 10%. **A fresh apply is idempotent:** `--check` now flags params.ts differing from the derivation, and after the last apply it differs in nothing (one key moved on that write: `unknownKinds`, by 0.01). Tests: 1017 pass, 70 skipped, typecheck clean. The WP golden was regenerated (first change seed 1 week 1 start: starting gold 140 -> 135).

**The fixes:**
1. **The captive request budget** reads the engine's `lessonWeeksAt` / `skillXpTo`. An easy ask at Lv 6 is 2 x 36 XP x 1.75 x 1.10 = 139 gold over 2.5 weeks (was 274 / 5); Lv 11 / 16 / 21 are unchanged (1,260 / 4,774 / 17,326). A Trainer-week's surplus at Lv 6 is 2.7 WP (a quester-week 7.6).
2. **The coin share**, fitted where each difficulty is PLAYED (the weeks-weighted mean of each played level's split in its tier; a tier it is never the weekly quest in takes its middle row), solved by bisection. The old fixed point oscillated at Lv 1. The new indicator reads every played level. Readings: easy Lv 1 70.0%. Medium Lv 2-11: 62.3 / 61.8 / 61.0 / 58.0 / 57.4 / 59.3 / 60.0 / 60.1 / 60.3 / 60.3%. Hard Lv 12-16: 50.2 / 49.8 / 49.5 / 50.0 / 48.5%. Nightmare Lv 17-21: 39.4 / 39.9 / 40.0 / 40.4 / 40.4%. All within 3 points, so one split a tier holds: easy [0.125, 0.516, 0.526, 0.531], medium [0.384, 0.422, 0.44, 0.455], hard [0.301, 0.301, 0.344, 0.318], nightmare [0.23, 0.23, 0.23, 0.175].
3. **Idempotent apply.** The weights move only once the prices and the splits settle. A count within 3% of its target keeps its written weight, and the loop runs until the counts sit on their targets. Weights: recruit 0.0022, captive 0.00399, Material 0.0992; tickets a game 8.8 / 4.36 / 141.2 against 9 / 4.4 / 140.4.
4. **Stale text** fixed: loot/index.ts (inBox, openBox), the params boxTopIr comment, loot.mjs (3 points), captives.md (`broker.minLevel` 2 is Claude's). **The 5★ Value band** re-derived on its rule, "a whole nightmare quest's gold reward at the top": since D-1099 point 16 that is its coin, 40% of the Lv 21 nightmare reward, so 2,553 gold (was its gold half, 3,191). relics.md updated.
5. **`quest.unknownKinds`**, a new trace row: 5.70 / 2.82 / 91.47 = each kind's share of the tickets loot deals a game. So the Market's Unknown wares and the events' free Unknown (`drawKind`) are about 91% Materials once the Forge stands. Flagged as a side effect of the fitted counts.

Other values re-derived on this pass: one price a tier 60 / 246 / 1,703 / 10,105 gold; Lv 21 about week 726; `relicModByStar` 0.047 / 0.062 / 0.092 / 0.136 / 0.196 (the lower 5★ band moves the anchors' Value stars).

### Step 4, round 4 (agent 4, 2026-11-22): the designer's calls on the audit (D-1099 points 22 to 25)

**`--check`: no indicator; a dry-run after the last apply is empty** (two applies to the fixed point, then 0 changed). Tests: 1019 pass, 70 skipped, typecheck clean (2 new in loot-round2: the lean at 3 plain rows, a recruit prize as a box). The WP golden was regenerated (week 1 start: the 1★ box rung's worth).

- **Point 22:** a leaned row's weight is `leanMult` (3; the Super lean 5), not 3x its own (engine/loot `loot`). The paper's counts are at no lean: a lean moves value between rows (a choice, not WP), so the fit is the plain pull's.
- **Point 23:** a box rung is worth a week of progress at the level it lands on (the row's progress x 10): 1★ 19, 2★ 218, 3★ 496, 4★ 2,319, 5★ 5,666 gold (after rungs 0 / 6 / 39 / 101 / 241).
- **Point 24:** Material by tier is an open line, not an indicator: T3 43 against 60.6, T4 84.2 against 67.6, accepted.
- **Point 25:** the ladder's recruit prizes past the first two unit tickets (rung 0's recruit and the first captive prize, paid as a recruit, D-1028) are boxes: `P.prestige.ladder.prizeBoxes`, 20 a game, [rung, star, worth], from [12, 2★, 252] to [240, 4★, 5,666]. Their worth is the same week of progress where each lands, and the star follows that level's tier row. The prize cycle otherwise stands: D-1027 (the first relic a relic, later Materials, a relic while no Forge), D-0428 (a captive prize a recruit while no pens), the stars +½ a round to 4★. The manpower rungs are unchanged (the rungs carry the manpower, not the prizes). The ladder now pays 2 recruits, 19 captives, 19 Materials and 1 relic a game.
- **The refit:** recruit target 34 - 3 - 2 = 29, captives half of loot's recruits. Weights: recruit 0.0199, captive 0.0147, Material 0.107. Tickets a game 28.5 / 14.2 / 137.6 against 29 / 14.25 / 140.4. `quest.unknownKinds` 15.8 / 7.89 / 76.3.
- Prices 60 / 246 / 1,703 / 10,103 gold; Lv 21 about week 727.

### Step 5: the fresh audit (2026-11-22)

Pass 1: 18 of 20 rows matched; the loot model matched the engine rule for rule; seven findings (the lean inert on fitted weights, the Lv 6 captive request budget 2x, `--check` blind to the coin drift and the Material supply by tier, a non-idempotent apply, the box rungs' stale peg, stale text and recruit sources). The mechanical ones fixed in round 3; the designer ruled the rest (D-1099 points 22-25). Pass 2: all 10 recomputed groups match; two consequences to the designer (5★ Value common at Lv 21; a lean's ticket flood and coin shift), both accepted as they are (points 26, 27); one stale cite fixed by the coordinator.

After the merge: 1019 tests pass, 70 skipped; one no-crash run (3 seeds x 40 weeks, not a tuning input): no error, no death; the mean merc level 2.7 at weeks 31-40 against the paper's Lv 7 at week 23, Morale-walled 70%: the auto-player's lag known before this rework (NOW "Next" 1, D-1079), not measured against the new paper yet.

## Verdict

Built and balanced on paper: the loot engine (rarity draw, loot table, lootbox with its gacha reveal, box rungs), the captives and the Broker's Hall, the relics; every new number on a formula in the trace list, the designer's targets flagged and ruled. Next: the designer's NEW GAME playtest; the auto-player's lag against the paper's opening stays open (it is the next balance item, on paper first).

