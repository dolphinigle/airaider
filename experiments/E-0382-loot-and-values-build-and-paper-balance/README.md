---
id: E-0382
title: The loot and values rework, built and balanced on paper overnight
date: 2026-11-21
status: running
type: sim
question: Built to the specs (captives.md, relics.md, loot.md; D-1094 to D-1099), does the re-derived paper table sum with no indicator and every new number traced to a formula or a key-table row?
verdict:
decisions: [D-1094, D-1095, D-1096, D-1097, D-1098, D-1099]
commit:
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

## Verdict
