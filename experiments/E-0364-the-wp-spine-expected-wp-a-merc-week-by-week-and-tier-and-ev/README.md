---
id: E-0364
title: The WP spine: expected WP a merc-week by level, and every budget as a share of it; balance.md becomes the main balancing guide
date: 2026-11-17
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: What does a merc of each level produce a week (in WP) in the game as it plays now, and where does each system's number sit when it is written as a share of that?
verdict: The spine is W of a 2★ Job skill grown by home work x the band's expected Effectiveness (1.10 WP at Lv 1, 3.41 at Lv 9, 4.75 at Lv 14, 5.81 at Lv 18, 6.23 at Lv 20, where the old W-by-level column read 7.65). It fits baskets, wages, quest pay, payback and the Prestige ladder, and gold needs its own ledger. Five places leave their budget, the Market against home goods first.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 4aac3bef9         # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-11-17, verbatim, in order (D-0921 to D-0925 hold them):

> pls record balance budgeting principle is WP/week. For example, for tier 1 needs, the key thing balancer needs to decides it the number X: how much WP/week/merc needed for that resource. For example, say X is 0.1. Then wood, who is worth 1 WP, is consumed at rate of 0.1 per week. Same for Tier 2 with a different X, etc. These are not hard guidelines but rather guiderails to make all the options roughly equally attractive and "there is no wrong way to play". Production building effectiveness is also roughly budgeted, e.g., at Tier 2, the baseline effectiveness from all sources (upgrades, relics, toggles) is set, Eg.., +10%. then the numbers are adjusted from that. Same principles everywhere.

> if this is not already included in the balance principle you should spawn a Fable agent (and only that task, fable is expensive) to redo the balancing guidelines / principles / budgeting starting points.

> same for balancing quest rewards, etc, it comes from this princpile.

> aka "how much WP is expected to be produced each week by each merc at certain weeks/tiers" then those numbers are moved around / experiment / etc.

> the table of expected WP shouldnt be at "week xxx", i think, rather, should be at merc level 1, 2, 3, ...

> it should take into account the expected work effectivness etc. just make sure to not double dip, e.g., if you put efectivness to merc wp, then remove it from when balancing production wp

> the fable agent should write the MAIN BALANCING GUIDE, not just budgeting guide. it can USE budgeting to help. the ones you told him should be guidelines not rules

> it doesnt have to force it to work or if theres a better way it should recommend

balance.md's budgets were each set against a different yardstick (weeks of income, a bench line, a tier frame). This record builds the one yardstick the designer names, from the engine's formulas and the benches' measured weeks, writes every budget as a share of it, and rewrites `docs/design/balance.md` as the main balancing guide with the spine as one tool in it. What would change our minds: a system whose number cannot be read as a share of a merc-week (then it needs its own budget), or measured output far from the formula's (then the spine is the measured one).

## Setup

Main at 4aac3bef9 (the engine did not change to ad6e88875). No number moved, no engine code touched, AI off.

- `spine.ts` (paper, no game played): reads `P`, the ported data and the tree's cost functions, and prints every table of balance.md section 5: how a Job skill follows the merc level (the engine's XP rules, stepped a week at a time), the spine by level, each building's Effectiveness ceiling, X per tier and the baskets, quest pay in spines, prices, payback, the gold-side rates, Prestige and the ladder in hands. `cd v5 && npx tsx ../experiments/E-0364-*/spine.ts > ../experiments/E-0364-*/spine-out.md`. Rerun it after any number moves. Its two set inputs are at the top: the Job skill's star (`SPINE_STAR` 2) and the expected Effectiveness (`E_BUDGET` by level band, `E_TIER` by building tier).
- `played.ts`: one auto-played game, seed 1 x 120 weeks, read only. Every 5th week it lists each worker in a worker Job with its merc level, the Job skill's trained level, its work and its building's Effectiveness by source. Output `played-s1-120.md`. 5 min 57 s of CPU under the heavy lock (33 min of wall clock, most of it waiting for the lock).
- `measured.mjs`: reads E-0362's bench dumps (`/home/irvan/airaider-rebal/experiments/E-0362-*/raw/cA-6-120.json`, `cA-1-240.json`, `cAmany-6-120.json`; no game played) and prints, per milestone week, mercs, hands, a production hand's work, goods made, quest gold, wages, Morale, rungs and levels. Output `measured-out.md`.
- Also read: E-0362's bench reports (`cA-6-120.txt`, `cA-1-240.txt`) for the gold by spending, baskets by role and the medians table, and E-0363's baseline dump (`q0-2-60.json`) for the home-made share of the upper Morale goods.

## Result

### The spine

spine = W(the Job skill the level implies) x (1 + the band's expected Effectiveness). Full table: `spine-out.md` section 1 and balance.md section 5.

| Lv | 1 | 5 | 9 | 10 | 12 | 14 | 15 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|
| Home weeks to reach | 0 | 12 | 45 | 58 | 88 | 127 | 150 | 232 | 263 | 298 |
| Job skill implied (2★) | 1 | 4 | 7 | 8 | 9 | 9 | 9 | 10 | 10 | 10 |
| W(skill) | 1.00 | 2.05 | 3.10 | 3.45 | 3.80 | 3.80 | 3.80 | 4.15 | 4.15 | 4.15 |
| Expected Effectiveness | +10% | +10% | +10% | +25% | +25% | +25% | +40% | +40% | +50% | +50% |
| **Spine (WP a week)** | **1.10** | **2.25** | **3.41** | **4.31** | **4.75** | **4.75** | **5.32** | **5.81** | **6.23** | **6.23** |
| W(Lv), the old column | 1.00 | 2.40 | 3.80 | 4.15 | 4.85 | 5.55 | 5.90 | 6.95 | 7.30 | 7.65 |
| Wage ÷ spine | 18% | 27% | 32% | 30% | 34% | 42% | 41% | 48% | 48% | 53% |

- **The skill, from the engine.** Every unit joins at Lv 1 with every skill at 1. A week of home work gives 15 x (1 + 0.05 x (Lv - 1)) merc XP and 10 XP in the Job's skill; a skill never passes the merc's level; past its star cap (1★ Lv 5, 2★ Lv 9, 3★ Lv 13) it earns a fifth, then a fiftieth. So a worked Job skill runs at about 0.8 of the level to Lv 12 and a 2★ skill stops at 9 to 10. W(level), the old table's column, is a ceiling no unit reaches without training.
- **The skill, played** (`played-s1-120.md`): Job skill ÷ merc level is 0.6 at Lv 3 to 12 (Jobs change hands, and quest weeks train no Job skill); a merc's work is about 0.8 of W(skill implied). The Job skills' mean star is 1.2 to 1.3 for gatherers, 1.9 on Prestige and Morale buildings, 2.1 to 2.5 in workshops, so 2★ is the spine's star.
- **Effectiveness, played:** mercs of Lv 1 to 9 worked at +2% to +18% (mean +10%); Lv 10 to 12 at +26% to +29% (steps 11, toggles 12, gold levels 4, relic 0). By building tier 2 / 3 / 4: gatherers +15 / +32 / -, Prestige +5 / +28 / +41, Morale +5 / +11 / +21, workshops +5 / +10 / -. The spine's +10% and +25% are these; +40% and +50% for the two late bands are extrapolated and have no played read.
- **The bench against it** (`measured-out.md`): a production hand's work is 1.3 WP at week 20, 1.9 at week 120 and 2.5 at week 240, which is 0.5 to 0.65 of the spine's base W at the mean merc's level at every week. The top home worker makes 5.9 WP at weeks 211-240.

### Each system against the spine

| System | Budget (starting point) | Today | Gap |
|---|---|---|---|
| Consumption, every need to tier 1 / 2 / 3 / 4, of the anchor level's spine | 25 / 30 / 35 / 40% | 22 / 26 / 36 / 56% (0.75 / 1.26 / 2.09 / 3.49 WP) | 12% under, 12% under, on, 40% over |
| X, one item alone (WP a merc-week), of a tier-N merc's spine | follows the row above | 0.15 / 0.225 / 0.525 / 1.05 = 6.7 / 4.7 / 9.9 / 16.9% | - |
| Basket + wage, of the merc's spine | under 100% | 54-69% to Lv 14, 81-84% at Lv 15-18, 104-109% at Lv 19-20 | over at tier 4 |
| The measured basket, of the mean merc's spine | the anchor-level budget | 35-40% early, 56-72% from week 91 | twice it: every merc draws every item that is on |
| Effectiveness by level band (in the spine) | +10 / +25 / +40 / +50% | played +10% and +27%; late bands unread | on where read |
| Effectiveness by building tier | +0 / +15 / +30 / +45% | ceiling +30 / +60 / +90% with every toggle fed; Shrine, Laboratory and the Morale buildings +5 / +10 / +15 | uneven by building |
| Quest pay a goer, in spines (easy / medium / hard / nightmare) | 3 / 6 / 12 / 18, flat by level | medium 4.1 at Lv 1, 6.3 at Lv 10, 8.7 at Lv 14, 8.3 at Lv 20 | 30% under early, 40% over late |
| Wages, of gold | 20-25% (D-0526) | 23-24% of one medium quest on paper (15 mercs); 13-17% measured | under, because the squad earns 1.3 to 2.7 medium quests |
| The Market's goods, of gold | 15% | 31% (weeks 91-120), 47% (weeks 211-240) | 16 to 32 points over |
| Builds and upgrades, of gold | 40%, about one node a week | 43% to week 150, 20% after; 1 to 2 nodes a week | on, then the tree thins |
| Prices | goods in merc-weeks, gold in medium quests | a tier step 0.6 mw + 0.15 quests / 2.8 + 0.36 / 7.7 + 1.03 | no gold price over one quest; tier 2 cheap for its place |
| Payback of an output purchase | 5 to 25 weeks | tile 2-27; toggle 5-50 (three workers), 16-150 (one); gold level 58-117 and rising; boost 193-390 | gold levels and boosts far over |
| Supply and loan | a real second avenue (BT-009) | 1.5 and 1.4-1.8 spines a merc-week; 1-3% of gold | small |
| Healing | 5-12% of quest pay | 3-8% | on, low |
| The Forge's need | a 5★ only for a specialist in a maxed Forge | 1★ at Lv 4, 3★ at skill 9 with one upgrade, 4★ the whole Forge, 5★ skill 15 | on |
| Prestige: hands needed ÷ the manpower limit | a fifth at rung 20, two fifths at rung 50 | 21% / 39% | on; the ladder's soft end at rung 55-65, games stand at 52-57 |

### Where today's numbers leave their budget (the top five)

1. **Home goods against the Market (D-0916).** Market goods are 31-47% of gold; the upper Morale goods are 32-60% home-made (E-0363's baseline, weeks 21-60); at week 120 the baskets draw about 48 WP a week, the base makes 24 and buys 28. A hand moved from a Prestige building to a workshop gives up 147 Prestige to make goods the stall sells for about 95 gold, and one goer's hard week earns six times that. A hard goer's week buys 6 merc-weeks of goods at a markup of 2 and 4 at 3. Direction: the stall's stock, then late gold, then a markup well above 3 on the upper tiers.
2. **The tier-4 basket, and baskets drawn by every merc.** Tier 4 is 56% of a Lv 20 spine against 40%. Direction: `itemWp` tier 4 toward 5, or call tier 4 a luxury.
3. **Quest pay climbs against home work** (medium 4.1 to 8.7 spines), with idle gold in 43-70% of weeks after 120 and wages at 13-17% of gold. Direction: `budgetPerLevel` toward 0.03, or the wage's slope up.
4. **Gold levels and boosts** pay back in 58 to 390 weeks; no boost is bought in any 240-week bench. Direction: price down five to ten times or percent up.
5. **Effectiveness by building is uneven**, and the building relic adds nothing in play. Direction: the boost's and the relic's percent.

### What was changed in docs

- `docs/design/balance.md` rewritten as the main balancing guide: recommendations to the designer; goals, principles (the budget principle first, D-0321's twelve keep their numbers), Song of Syx, the hard rules; the player model; a pass in order; what the bench measures; the spine and its budgets; targets by system; then the starting-number tables, the paper walk and the earlier rounds' history, kept.
- Lines of the kept tables that lagged the engine were fixed: the quest budget's difficulties (4.5 / 7.5 / 11) and its per-goer table, the enemy budget (1.9 / 2.3 / 2.8 / 3.3), decay (the D-0850 rates), the starting wood and herbs (22, 4.5), and the W column's header. The Quests bullets still carry more history than current fact; they were not audited line by line.

## Verdict

The spine holds as the designer framed it, with three readings and two limits (balance.md "Recommendations to the designer"):

1. Keyed by level, with the Job skill the engine's XP rules give (a 2★ skill) and the band's expected Effectiveness inside it, it describes a merc's own week well: baskets, wages, quest pay, loans, payback, and the Prestige ladder, whose soft end it puts at rung 55 to 65 where the benches stand at 52 to 57.
2. Gold does not hang off a merc's home WP. It hangs off the squad's quest pay, itself a multiple of the spine. Prices hang off a building's tier, not a level row.
3. Combat odds, the pacing lines and the pressure principle are not WP budgets.

No decision record is written here; the coordinator records what needs one.

## Next

1. The balancer reads balance.md sections 5 and 6 and takes the five off-budget places in order, habits first.
2. The next 240-week bench prints two spine reads: a production hand's work against the spine at the mean level, and the Effectiveness its workers stand in (the +40% and +50% bands are unread).
3. The designer rules on the five recommendations, first whether a veteran's Job skill should keep up with its level.
