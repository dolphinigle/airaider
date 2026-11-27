---
id: D-1131
title: "Raids at the world level, the director's calm removed, the Windfall Cart at a merc's WP on the row: a sensible player now answers every raid (0.3 / 7 / 34 / 123 WP a raid), the director gives +0.44 / +1.39 / +2.86 / +4.98 WP a week"
status: accepted
date: 2026-11-27
decided-by: designer      # the rulings (D-1103 points 501, 502, 505; point 502's "removed" Claude's call); the derivations on paper Claude's (balance.md principles 1-3)
supersedes: []
amends: [D-0406, D-1127, D-1129]
superseded-by:
evidence: []
sources: []
---

## Context

D-1129's paper pass on the events found three misses, put to the designer in balance.md section 6 points 13, 14 and 18. The designer, verbatim (D-1103):
- point 501, on the raid a level above the world (unwinnable for the table's squad): "pls fix raid so its not one level above the world then?"
- point 502, on the calm after a hard week (it fires on any injury, so the director dealt almost no bad event): "calm after hard week thing probably should just be removed or smoothed out." Claude's call: removed (one rule fewer; the bad events are forecast anyway).
- point 505, on the Windfall Cart paying a third to a half of point 478's "about one or two mercs' WP a week": "(6) windfall cart paying less, why??? isnt that a bug?" Yes.

Pen and paper only (balance.md section 1): no bench, no seed run, own keys only; the parked `apply` drift (22 keys) stays.

## Decision

### Engine

- **A raid at the world level** (point 501). `quest/board.ts makeThreatQuest`: a raid and a debtor's raid (Debt Collectors take the raid's form) are dealt at the board's top open difficulty (the nightmare aside) at the world level, as the escape attempt already was. `P.threats.raidLevelUp` deleted; `makeQuest`'s `payLevel` option, used only by it, deleted (the card's budget was already at the world level).
- **No calm** (point 502). `events/director.ts drawWeek`: the bad roll runs every week its 2-week spacing allows; company mood's bad side is no longer skipped either. Deleted with it: `P.events.calmWeeks`, `isHardWeek` (and its export), `WeekLog.hard` (only the calm read it) and its write in `week/index.ts`.
- **The Windfall Cart** (point 505). `dealNow`'s goods: 1-2 × (rolled, `P.events.windfallMercs`) a merc's WP as the Core Balancing Table reads it, `workW(L) × (1 + effTarget(L))` (base WP × (1 + the row's target Effectiveness, `P.contracts.effTarget`)), at `L = worldLevel(s, worldSquad(s))`, the level the board and the Contracts Office read. Both readers are the engine's own (`params.workW`, `contracts.effTarget`); no new formula. Was base WP alone at the raw Prestige rungs' level (`worldFromRungs`).

### The paper (tools/balance/derive.mjs 13c, rules.mjs, tables.mjs; balance.md R111, R112, R114-R116, the events block, section 6)

**The director (R111)**, the exact chain with no calm (one case where D-1129 had three):

| Tier (middle row) | Bad a week | Good a week | Bad WP | Good WP | Net WP a week | Of the company's week | Of the progress |
|---|---|---|---|---|---|---|---|
| T1 (Lv 3) | 0.22 | 0.47 | −0.16 | +0.60 | **+0.44** | 4.3% | 10.7% |
| T2 (Lv 9) | 0.22 | 0.47 | −1.02 | +2.41 | **+1.39** | 1.5% | 5.1% |
| T3 (Lv 14) | 0.22 | 0.47 | −2.83 | +5.69 | **+2.86** | 0.9% | 4.0% |
| T4 (Lv 19) | 0.22 | 0.47 | −7.24 | +12.22 | **+4.98** | 0.6% | 2.8% |

Was, with the calm as built: 0 bad a week, +0.57 / +2.31 / +5.51 / +11.93. The good side rose from the no-calm case's 0.52 / 2.08 / 4.96 / 10.75 by the cart alone: the cart now 3.07 / 10.05 / 21.60 / 44.70 WP (1.5 × the row's Merc WP; was 1.5 / 3 / 6 / 16.5). By count the good still outnumber the bad about 2 : 1, and a 3★+ bad event comes about once in 20 weeks from T2 (mostly the escape).

**The escape (R112) and the debtors (R113):** neither formula read the calm (R112's weight is already the no-calm chain's), so no key moves: `events.weights.bad.escape` stays 6.26, which the chain now deals 1 in 24.0 weeks at T2-T4; `threats.debtChance` stays 1/15.

**Raids (R114).** At the world level the table's squad is the card's balanced squad (× 1 the threat, over R100's 0.85 loss line), so it wins at the difficulty's odds and a win costs the balanced quest's one down, inside the table's pay (R95). The level up's ρ (R101's HP × damage, R93's combat Effectiveness) is gone from the paper, and with it the 2.5 downs of a win at the bare edge. Answering is the week's send; a loss keeps the fights' gold, the rest of the squad's downs, and the take capped at the gold held.

| Tier | Card | V (WP) | Won by the table | Answer / leave (WP against a week with no raid) | A raid costs | A week (every 7) | Of the company / progress |
|---|---|---|---|---|---|---|---|
| T1 (Lv 4) | easy | 9.5 | 95% | −0.3 / −3.3 | 0.3 (answer) | 0.04 | 0.2% / 0.7% |
| T2 (Lv 9) | medium | 53.3 | 80% | −7.0 / −35.0 | 7.0 (answer) | 1.00 | 1.1% / 3.7% |
| T3 (Lv 14) | hard | 151.2 | 70% | −33.6 / −74.7 | 33.6 (answer) | 4.79 | 1.5% / 6.7% |
| T4 (Lv 19) | hard | 304.1 | 70% | −122.6 / −193.0 | 122.6 (answer) | 17.51 | 2.1% / 9.9% |

**A sensible player now answers every raid**: answering beats leaving by 3 / 28 / 41 / 70 WP. Was: won by none, left everywhere, 3.3 / 35 / 75 / 193 WP a raid (0.5 / 5.0 / 10.7 / 27.6 a week, 9-18% of the progress). T4 costs the most because answering trades its weekly nightmare for a hard card.

**Raided (R115):** it now lands only on a lost raid (5 / 20 / 30 / 30%): about −0.06 / −0.5 / −1.5 / −3.0 Morale a merc-week on average (was a standing −1 / −2.3 / −5 / −9.7 while raids were left). Its 8 weeks and its first week's bite are unchanged (section 6 point 16, rewritten).

**Company mood (R116):** −0.03 points a merc-week (the calm had made it +0.29 from T2).

### Keys written (old → new)

No `balance-apply` key moves (the escape's 6.26 and the debtors' 1/15 stand). Deleted from `params.ts`: `threats.raidLevelUp` (1 → gone), `events.calmWeeks` (1 → gone). The Windfall Cart's formula moved in code, not a key (`events.windfallMercs` stays [1, 2]). `--check` after: `apply` only (the parked 22 keys).

### The rule texts

balance.md: R111 (no calm, the cart at the row's Merc WP; its Check line "no calm" dropped), R112 (the calm out of the text and the Check), R114 rewritten (the title: "at the world level the table's squad wins a raid at its difficulty's odds, so a sensible player answers it; a lost one's bite is the gold held"; point 501 quoted; the Reads without R93's E), R115 (Raided on a lost raid), R116 (no calm), the events block regenerated alone (by its marker; `--doc` stays parked), section 6 points 13, 14 and 18 settled, 15 and 16 rewritten for raids that are answered. `docs/design/events.md` (the schedule and the knobs without the calm), the Events page (the director row and the background line without the calm, the threat card's "as hard as the hardest" and its difficulty at the world level, a Notes row for points 501, 502, 505) and its Event list tab regenerated from `tools/event-list.py` (the Threats intro at the world level, the Windfall Cart's "a merc's WP at the quests' world level").

## For the designer

- **Raids are a fight you take now.** At the world level a company at the table wins a raid 95% in T1, 80% in T2 and 70% in T3-T4, so answering always beats leaving it. A raid then costs about 0.3 / 7 / 34 / 123 WP (most of it the lost 20-30%), 1-10% of the week's progress; before, every raid was left and cost 9-18% of the progress.
- **The calm is gone:** the director deals about one bad event in 4-5 weeks and two good ones for each bad, at every tier. Net it still gives a little: about +0.4 / +1.4 / +2.9 / +5 WP a week (1-4% of a tier's week).
- **The Windfall Cart now pays what you asked:** one to two mercs' WP at the company's level (about 3 / 10 / 22 / 45 WP at the tier middles, was 1.5 / 3 / 6 / 16.5).
- **Still open:** a lost raid takes only the gold held (section 6 point 15), and Raided's 8 weeks outlast the 6-8-week raid clock (point 16), though it now lands only on a loss.

## Sample for the designer

The paper's raid and director rows (`node tools/balance-table.mjs events`), and the golden test's cart:

```
| Tier | Bad a week | Good a week | Bad WP | Good WP | **Net WP a week** | Of the company's week | Of the progress |
| T1 | 0.22 | 0.47 | -0.16 | 0.60 | **0.44** | 4.3% | 10.7% |
| T2 | 0.22 | 0.47 | -1.02 | 2.41 | **1.39** | 1.5% | 5.1% |
| T3 | 0.22 | 0.47 | -2.83 | 5.69 | **2.86** | 0.9% | 4.0% |
| T4 | 0.22 | 0.47 | -7.24 | 12.22 | **4.98** | 0.6% | 2.8% |

| Raids (R114) | Card (top open, the world level) | Its value V (WP) | 2.5 V | Gold held + the week's quest gold | Won by the table | Leave / answer | Cost a raid | A week (every 7) |
| T1 (Lv 4) | easy | 9.5 | 23.7 | 3.3 | 95% | -3.3 / -0.3 | 0.3 (answer) | 0.04 |
| T2 (Lv 9) | medium | 53.3 | 133.2 | 35.0 | 80% | -35.0 / -7.0 | 7.0 (answer) | 1.00 |
| T3 (Lv 14) | hard | 151.2 | 378.0 | 74.7 | 70% | -74.7 / -33.6 | 33.6 (answer) | 4.79 |
| T4 (Lv 19) | hard | 304.1 | 760.2 | 193.0 | 70% | -193.0 / -122.6 | 122.6 (answer) | 17.51 |

Windfall Cart (test/events.test.ts, seed 1, the rng at 7):
  a company of Lv 9 mercs: world level 9, a merc's WP 6.7  -> "9 wood added to the stock."  (1.34 mercs)
  a company of Lv 14 mercs: world level 15, a merc's WP 16.48 -> "22 wood added to the stock." (1.33 mercs)
Raiders Sighted (test/events-part2.test.ts, seed 3, week 12): the card easy, Bandits, at the world level, due week 15.
```

## Consequences

- `test/events.test.ts`: the calm's test replaced by "no calm": a hard week (a lost quest, an injury, debt) draws the same events as any week; the `hard` field dropped from the history fixtures (the type has none); a new golden test of the Windfall Cart (base WP × (1 + the row's Effectiveness) at the world level, exact goods at Lv 9 and 14).
- `test/events-part2.test.ts`: the raid card's level is the world level (was the world level + 1); the mood fixture's `hard` dropped.
- `test/relations.test.ts`'s seed-2 fixture (30 auto-played weeks) moves with the director's changed draws: the rivals bury the hatchet at week 27, Lian Zhao and Cecily Doukas become friends at week 30 (so week 30 now posts a notice), and m1's Relations rows follow.
- The WP golden regenerated, its header naming the first change per seed: the first Windfall Cart's goods at a week's start (seed 1 week 3, 2 week 7, 3 week 9, 4 week 9, 5 week 12, 6 week 9); with the cart as before, the calm's removal moves seeds first at week 12 / 12 / 10 / 17 / 18 / 31 (a bad event the calm had skipped); the raid's level moved no first change.
- `v5/ARCHITECTURE.md`: `isHardWeek` and `WeekLog.hard` out of the events row.
- Not touched: the Embassy and `P.factions` (D-1132's), the other balance.md blocks.
