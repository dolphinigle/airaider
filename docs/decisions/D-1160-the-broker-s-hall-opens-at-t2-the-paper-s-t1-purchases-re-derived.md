---
id: D-1160
title: The Broker's Hall opens at T2; the paper's T1 purchases re-derived
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: designer      # the tier is the designer's (D-1103 point 647); the re-derivation, the applied keys and the new reward row are Claude's
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer, verbatim (D-1103 point 647): "broker hall should be T2 yea?" The Buildings tab's card for the Broker's Hall (`docs/production-chains.html`, BLD, the one source, D-1135) had no opening tier (null), so the engine's `buildTier` read it as T1. That meant it was built at the T1 price, and its research held a T1 Prestige price. In the tree its research already sat under the Training Pit or the Forge, both T2 buildings, so the price was the only thing at T1.

## Decision

- **The card:** the Broker's Hall opens at T2 (`opens` 2). Its note says so. The research node's subtitle in `docs/research-mock.html` adds "· T2"; its place in the tree is unchanged (any of the Training Pit or the Forge). Re-ported: `ledger.json` (`opens: 2`) and `research.json` (the subtitle). `foes.json` is kept as on main.
- **The engine:** `buildTier("Broker's Hall")` is 2, read from the card (`P.base.buildTier` has no entry for it). The Build costs the T2 build price in its line's T2 materials (6.1 WP of planks and furniture, 121 gold). Its research holds the T2 Prestige price (3).
- **Its upgrades:** under `nodeCost`, a node costs its own tier or its building's build tier, whichever is later, so every T1 node of a T2 building is priced at T2.
  - **Medium Requests** (a T1 special, parent Build) can be bought as soon as the Hall stands, at the T2 price (3 Prestige, 121 gold).
  - **The Hall's own Tier 2 step** is also priced at T2, as the Forge's and the Prison's are.
  - **Reward targeting** (T2) waits on that step.
  - **Hard Requests** (T3) and **Nightmare Requests** (T4) are unchanged.
  
  The ladder still lines up with the War Room's: medium at T2, hard at T3 and nightmare at T4.
- **The paper:** the Hall's three T1 purchases move to T2. These are its research and Build, Medium Requests, and its T2 step. T1 now has 96 purchases (was 99) and T2 has 217 (was 214). The total stays at 680. Re-derived with `node tools/balance-table.mjs --check --fresh`. Applied with `balance-apply`, except `start.gold` and `start.stock`, which stay the designer's temporary playtest opening (D-1103 points 623, 625). The keys that moved, each one following from the weeks a level:
  - `roster.levelWeeks`: T1 levels 10.95 to 10.55 weeks, T2 levels 25.62 to 25.98 (T3 and T4 unchanged).
  - `prestige.ladder.rungs`: 318 to 319 rungs. The thresholds shift by a few Prestige each (rung 12: 110 to 103; the last: 4736 to 4744).
  - `prestige.ladder.boxes`: the 5★ box is now after rung 317 (was 316).
  - `prestige.ladder.prizeBoxes`: rung 12's box is now worth 194 (was 78). With the shorter T1 levels, the paper now reaches rung 12 at Lv 7 instead of Lv 6, so the box is worth a week of progress at Lv 7. It is still 2★. The other boxes are unchanged.
  - `quest.unknownKinds`: recruit 15.33 to 15.31, material 77.02 to 77.04.
  - The Prestige prices (1 / 3 / 9 / 21) and every other price stay as they were.
- **The ladder's reward table:** the new rung, 318, is a consumable rung, so R87 asked for a row for it. Claude added `[318, 'item:skillXp:random:1']` by E-0406's rule: after a gold rung comes a Skill XP item, the forms take turns, and the star is the one nearest the rung's value (106 gold at Lv 21, so the 1★ at 38). `--check` is clean apart from the two parked opening keys.
- **balance.md:** only the blocks this change touches were regenerated: key-table, thralls, prestige, time, loot, events and misc, plus the T2 relic line in the indicators. The opening, simulation and winter blocks stay parked at the 1215-gold opening.

## Consequences

- The Broker's Hall is now a mid-game building in price as well as in the tree. A T1 company cannot buy it.
- `params.ts`'s ladder and level weeks follow the new purchase count. The WP golden was regenerated. The auto-player builds no Broker's Hall in its 60 weeks. On each seed the first change is a merc's level or a building's output (the XP pace), or the Prestige held and gold (the rungs): seed 1 week 28 done, seed 2 week 30, seed 3 week 29, seed 4 week 22, seed 5 week 27 and seed 6 week 21. No seed is stuck. Before the regeneration, the full suite failed only on the golden's 6 seeds (1191 passed). After merging main (D-1153, points 644 and 648-651), the paper still matches params, apart from the parked start keys. Against main's golden the first changes are:
  - seed 1, week 22 end: the auto-player buys the Guild Hall, not the Hunter's Lodge;
  - seed 2, week 59 done: gold;
  - seeds 3, 4 and 6 (weeks 47, 18 and 30 done): a building's output;
  - seed 5: unchanged.
  
  The golden was regenerated on the merged tree, and the full suite passes (1207 passed, 64 skipped).
- E-0406's `rungs.json` (read from the ladder page) still lists 318 rungs. A full re-run of `rewards.mts` would need that page re-read. The one new row is derived by the script's own rule.
