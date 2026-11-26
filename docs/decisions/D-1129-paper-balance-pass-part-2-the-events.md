---
id: D-1129
title: "Paper balance pass, part 2 (the events): the director's star scheme derived (the 4½★ 0.258 from week 35, the 3★ shapes from week 20), the escape 6.26 with the spacing, a debtor 1 in 15 a week, the quest dangers at their threat's share (foes on HP only, Dread Fog +100%); the calm, the raids and Raided flagged"
status: accepted
date: 2026-11-27
decided-by: claude        # derivations on the paper (balance.md principles 1-3; D-1103 point 495: the events' numbers are Claude's); the designer's targets untouched, the open choices in balance.md section 6 points 13-18
supersedes: []
amends: []
superseded-by:
evidence: [E-0410]
sources: []
---

## Context

D-1103 point 498: after the overnight build, the final balance pass on paper. Part 1 (D-1128) took every system but the events; this part takes the events (D-1126 part 1, D-1127 part 2) and closes with the zero-context audit (E-0410). The Events page's line: "Balance: the director's good and bad weeks and the raids' expected loss against their pay are worked out on paper after the design (math, no bench)." The designer: "the above i'll leave to you." (point 495). Pen and paper only: `tools/balance/` and `node tools/balance-table.mjs --check / events`; no bench, no seed run; own keys only (the paper's parked drift, R63 and the `apply` keys, stays: 27 keys, as D-1128 left it), written by a filtered apply.

## Decision

### 1. The director's weeks on paper (R110, R111)

**The scheme** (R110). D-0406's own numbers are the formula: a type's weight × 3/8 a star (1★ 8 → 2★ 3), its gate +10 weeks a star (the 2★ strong output at week 10, the 2½★ Blood Moon at 15). On the Event list's stars:
- `events.weights.bad.outputDisaster` (4½★) 0.42 → **0.258** (8 × (3/8)^3.5; D-1126 had taken one step past the −100%, not 1½ stars).
- `events.weights.good.outputHuge` (3★) 0.42 → **1.125** (8 × (3/8)², as the bad −100%: D-0406's scheme is symmetric by star; D-1126 had put the good one step under, which no formula gives).
- `events.weights.good.freeTicketRare` / `freeTicketTop` 1.3 / 0.49 → **1.313 / 0.492** (3.5 × 3/8, 3.5 × (3/8)²; D-1126's own, unrounded).
- `events.minWeek.bad.outputHuge` 15 → **20**, `events.minWeek.bad.outputDisaster` 20 → **35**, `events.minWeek.good.outputHuge` 15 → **20** (10 + 10 × (★ − 2)); `events.minWeek.good.refugees` new: **10** (Refugees, a new 2★ type in D-1126, had no gate; E-0410's audit). The bad −100%'s weight 1.125 stands. Dread Fog's week 20 and the free tickets' plain row's no gate are D-0406's own (Dread Fog off its 2★ star, D-1126's; the free recruit never had a gate).

**The weeks** (R111). The director as an exact chain (events/director.ts' pacing: two rolls a week with the none weight, the bad roll's 2-week spacing, the forced good after two quiet weeks, the calm on a share of the weeks, the pools as their gates and fits open; not a run), its WP by what each event bends at the tier's middle row: a production event ±10 / 50 / 100% of one building's week (the row's producers' WP over the buildings the tier stands: 1.2 / 7.5 / 18.9 / 47 WP at Lv 3 / 9 / 14 / 19), the 4½★ four of them; a need event one need's week (1.9 / 11.7 / 32.1 / 71.3 WP); Market Closed nothing (forecast); a quest danger the week's quest surplus (2.9 / 19 / 49.8 / 159.8 WP: the table's squad skips the danger's card, R117); a regional one only when no card of the weekly difficulty lies outside it; the Windfall Cart 1.5 / 3 / 6 / 16.5 WP; a free ticket its loot value (1.7-12.5 WP); Refugees 2.9 WP.

| Tier | The calm | Bad a week | Good a week | Net WP a week | Of the company's week | Of the progress |
|---|---|---|---|---|---|---|
| T1 | as built / on a loss only / none | 0 / 0.21 / 0.22 | 0.47-0.52 | +0.57 / +0.37 / +0.36 | 3.5-5.6% | 9-14% |
| T2 | as built / on a loss only / none | 0 / 0.18 / 0.22 | 0.47-0.52 | +2.31 / +1.26 / +1.06 | 1.1-2.5% | 4-9% |
| T3 | as built / on a loss only / none | 0 / 0.17 / 0.22 | 0.47-0.52 | +5.51 / +2.98 / +2.13 | 0.7-1.7% | 3-8% |
| T4 | as built / on a loss only / none | 0 / 0.15 / 0.22 | 0.47-0.52 | +11.93 / +6.39 / +3.51 | 0.4-1.4% | 2-7% |

**So the director gives, on every reading:** about 1-2% of a tier's week (2-9% of its progress past T1), more as the calm grows. By count the good events outnumber the bad about 2 : 1 at every tier, and a 3★ or bigger bad one comes about once in 20 weeks (mostly the escape), the same from week 35 to the end.

**D-1126's open question 1 ("mostly scary" late needs a week ramp):** answered on paper. The scheme's gates all fall in weeks 10-35 (T1 and early T2) and its weights are symmetric by star, so from week 35 the pool never changes: the late game is the same mix as early T2, two good to one bad. No existing formula ramps it (the scariness curve is flat and by scariness tier, not by tier of the game): a design call, balance.md section 6 point 17.

**The calm (found here):** D-0406's calm skips the bad slot "the week after a lost quest, an injury or debt" (`isHardWeek`). Since R95 and R100 step 5 the balanced quest costs about one down (edgeMargin 0.85: a squad needs × 1.77-1.87 the table to lose none), so on paper every week is hard: the director deals no bad event at all from the first quest (the escape and the bad mood events included). Easy too: its leeway u is on the foes' HP, not their damage a second (fight/foes.ts), so the front merc takes 1.5 u × edgeMargin = 1.02-1.28 of its HP (E-0410's audit; this pass first read R95's stale 1.5 u², a down on 57%). A miss no rule settles: section 6 point 13 (keep, or calm on a lost quest or debt only).

### 2. Raids: the expected loss against the pay (R113, R114, R115)

- **A level above** is × ρ the threat on each fight, ρ = (BASE(L + 1) ÷ BASE(L))² × (1 + E(L + 1)) ÷ (1 + E(L)) (R101: HP × damage; the foes' HP from the squad's damage, their hits from its HP; E R93's combat Effectiveness, the pack cancelling): 1.45 / 1.24 / 1.18 / 1.14 at T1-T4 (T1 read at Lv 4, the first raid's level). Its normal fights wear the squad ρ × the share, and that wear reaches the boss (R101's S ÷ S′, E-0410's audit): over the card's fights **1.45 / 1.32 / 1.24-1.33 / 1.18-1.25**, so the table's squad is 0.69 / 0.76 / 0.78 / 0.82 of the card's, under R100's 0.85 loss line at every tier.
- **The take:** 2.5 × the card's value is 24 / 133 / 378 / 760 WP, but it is capped at the gold held as the week resolves (after its quest is banked, before the contracts): in T1 the weekly ledger's purse at the end of the deadline week less its side incomes (3.3 WP at week 12; this pass first counted the week's quest gold twice, 13 WP, E-0410), then the week's quest gold (35 / 75 / 193 WP: the walkthroughs spend as the gold comes, purchases waiting, and the 4-week card lets a player spend first). The cap binds at every tier: the raid takes 14 / 26 / 20 / 25% of what it came for.
- **Answer or leave:** leave everywhere (no tier wins one). A raid costs **3.3 / 35 / 75 / 193 WP**, one every 7 weeks from the third rung (week 9 on today's ladder, R114's "about week 10" holds): **0.5 / 5.0 / 10.7 / 27.6 WP a week**, 3 / 5 / 3 / 3% of the company's week, **9 / 18 / 15 / 16% of its progress**.
- **The 2-3×:** the designer's ("it should bite"); on paper it never reaches its size, the gold held does. Section 6 points 14 (the level up) and 15 (the cap).
- **Raided** (R115; the designer: "ill guesswork 10 (see how the point -> morale translates though)"): −10 points over 8 weeks at Lv 4 / 9 / 14 / 19 is −1 every week / −4 → −1 / −8 → −1 / −15 → −2 Morale (−8 / −17 / −36 / −70 in all), its first week 25 / 50 / 73 / 83% of the level's step; a level's step is 44 / 21 / 13 / 12 points (the page's "15 points cost about a level" holds at T3). At the walkthrough's margins (0.27 / 3.4 / 1.5 / 0.31) it holds a merc's next level 8 / 1 / 7 / 8 of its 8 weeks, and with raids left every 7 weeks it is given again before it ends: a standing −1 / −2.3 / −5 / −9.7 Morale, every merc held in T1, T3 and T4 for as long as raids are left. Section 6 point 16 (its 8 weeks are Claude's).
- **Debt Collectors** (R113): the designer's "on average maybe one raid every 18 weeks" with its card blocking the roll 3 weeks: p = 1 ÷ (18 − 3) = 1/15. `threats.debtChance` 1/18 → **1/15** (1/18 dealt one every 21 weeks). A debtor costs a raid ÷ 18 a week; its weird mod half the time swings it, unpriced.
- **The Escape Attempt** (R112): D-1127's 0.3 w ÷ (W0 + 2 + w) = 1/24 left the bad roll's spacing out (the next week ineligible): with it 4.85 deals 1 in 30 weeks. The bad events come at q ÷ (1 + q), so the escape at c w ÷ ((1 + c)(W0 + w) + n) = 1/24: w = ((1 + c) W0 + n) ÷ (24 c − (1 + c)) with W0 = 26.88 (the derived 4½★ weight in; Market Closed out of its 3 halt weeks in 12). `events.weights.bad.escape` 4.85 → **6.26** (the chain deals it 1 in 24.0 at T2-T4 with no calm). The calm and its own 4-week target rule make it rarer ("can be less"): with the calm as built it never comes from T2; on a loss only 1 in 28-37. Its cost on paper is small (the unit's loot value, 2-3 WP; the card is an ordinary quest).

### 3. Company mood and solo moments (R116)

- **Mood:** 1 in 5 a week, good or bad evenly. A good event is 2.9 point-weeks a merc (everyone +3 for a week; A Holy Day +5 over 2 weeks to one race, about a third of the company), a bad one 3.2 (The Dread Hum, one gender, about half): **−0.03 points a merc-week, about 0**. As built the calm skips the bad side, so +0.29 from T2.
- **Its size:** a ±3 swing is 1 / 1 / 3 / 5 Morale at Lv 4 / 9 / 14 / 19: 11 / 3 / 4 / 3% of the level's Morale, 13-28% of its step, for one week (at T1 the "at least 1" makes it a quarter of the step: section 6 point 10).
- **Solo moments:** 1 in 3 a week to one merc, evenly among the moments that fit it, so they lean good: +2 point-weeks a moment for a merc with kin and an origin faction, +6 with an origin faction only (An Old Comrade has no bad twin outside a conflict), 0 with kin only, −2.25 with kin and the origin at war (Worried, about 5 weeks). Over the company it is under 0.1 points a merc-week: about 0. Not moved.

### 4. The quest dangers' pay (R117)

The Events page: "Every danger that makes foes stronger also raises the rewards, by the same share ... the balance pass checks it on paper." On R101 (the outcome rests on HP × damage) the engine's `makeFoes` scaled a condition's foes on their HP **and** their hits: × (1 + x)² the threat for × (1 + x) the pay (Blood Moon × 1.96 for × 1.4, a regional danger × 1.56 for × 1.25). R95's budget is the foes' HP (and R101's hazards add budget as HP, the hits unchanged), so a condition's "foes +x" is the budget +x, and the same share holds exactly. **Engine fix:** `fight/index.ts` makeFoes scales a quest condition's foeMult on the HP only. **Dread Fog** (the squad starts at half HP: × 2 the threat, the edge's state halved, R101's closed form linear in it): `events.dreadFogRewards` 0.3 → **1** (1 ÷ dreadFogHp − 1). For the table's squad a danger's card is still a loss (1 ÷ 1.4, 1 ÷ 1.25, ½ of the card), so it costs the week's quest. The share holds exactly on one fight; on 2-3 fights the stronger normal fights wear the squad more and that wear reaches the boss (R101's S ÷ S′, E-0410's audit): Blood Moon × 1.57 on 2 fights (a merc falls before the boss on 3), a regional danger × 1.34 / 1.49, Dread Fog × 2 on 2 (a merc falls on 3), against the pay's × 1.4 / 1.25 / 2: section 6 point 19 (pay by the card's fights, or keep the shown +x).

### Keys written (old → new), by a filtered apply of this pass's paths only

`events.weights.bad.outputDisaster` 0.42 → 0.258; `events.weights.bad.escape` 4.85 → 6.26; `events.weights.good.outputHuge` 0.42 → 1.125; `events.weights.good.freeTicketRare` 1.3 → 1.313; `events.weights.good.freeTicketTop` 0.49 → 0.492; `events.minWeek.bad.outputHuge` 15 → 20; `events.minWeek.bad.outputDisaster` 20 → 35; `events.minWeek.good.outputHuge` 15 → 20; `events.minWeek.good.refugees` (new) → 10; `threats.debtChance` 1/18 → 1/15; `events.dreadFogRewards` 0.3 → 1. Engine: `makeFoes` (foeMult on HP only). `--check` after: `apply` only (22 keys: the parked drift; R63's four lines are gone with E-0410's quest fixes below, and start.stock's derived 6.33 / 7.12 / 11.17 sits a hair under the written 6.34 / 7.14 / 11.24, left as written: the written opening holds).

### E-0410's audit, and the paper fixed

Two fresh Opus auditors (E-0410) went rule by rule. Fixed in the formula and re-derived:
- **The quests' fights** (R45, R64): the paper read the fights from `P.quest.length`, gone since E-0387 moved them to `P.foes.fights`, so every quest had 1 fight and a loss kept no gold (the check copied the same read). Now the mean of (f − 1) ÷ (2f) over the engine's fights. And every drop sits in the chest after the last fight (R101), so a loss keeps none (was E-0383's one drop on the old boss node). Re-derived: the expected surplus at Lv 9 / 14 / 19 17.0 / 41.9 / 126.6 → 19.0 / 49.8 / 159.8 WP, the prices T2-T4 16.8 / 51.9 / 183.9 → 18.1 / 71.8 / 353.1, a T4 level 217.5 → 101.1 weeks. No key written: the quest keys are the parked drift.
- **Easy's leeway** (R95, R111): linear, not squared (above): the T1 calm as built is every week.
- **The raids' threat over the card's fights and T1's purse** (R114), and **the dangers on 2-3 fights** (R117): above.
- **Refugees' gate** (R110): above.
- Stale rule texts brought to the engine: R24's Check line (the opening's lowest point through the winters), R88 (hard 2 or 3 fights, no level offset: built), R93 (the combat Effectiveness at +15 / 25 / 35% items: medium 40.9%, hard 102.8%, nightmare 206%), R94 (a Lv 21 merc 95 to 168), R99 (the counters +25% / +35%).

To the designer (section 6): point 19 (a danger's pay on 2-3 fights) and point 20 (the War Room's toggles: the engine's budget reads them at their shown size, the paper at net, and their goods go uncharged). Noted, not changed: the generated key table, opening and quests blocks and the Status numbers of R42-R66 show the paper before tonight (the parked `--doc`); R48's share has no tier-to-tier indicator (with the fights fixed it runs 41 / 27 / 23% at the tiers' starts, 19% at Lv 21); R61's nightmare box share 10.24% at Lv 17 sits in the fit's band (the parked loot fit); a Material ticket's value is the engine's ticketValue (the star line + its outside value), which the paper mirrors.

### Rules and tools

balance.md R110-R117 (section 3.14), the "events" block (section 5), `ESCAPE_WEEKS` 24 and `DEBT_RAID_WEEKS` 18 (the designer's targets, point 487) in tunables.mjs and "Who sets each tunable", section 6 points 13-18. Code: `tools/balance/derive.mjs` (13c, the events), `rules.mjs` (R110-R117 indicators; R115 has none, outside the table), `tables.mjs` (the events block), `writes.mjs` (the ten keys), `tree-dump.mts` and `content.mjs` (the engine's event rows). Only this pass's blocks (events, tunables) were regenerated; `--doc` waits on the parked apply.

### Every number left as the designer's, and Claude's readings flagged

The designer's: the 2-3×, the −10 points, the level up, raids from "about week 10" (rung 3: week 9), every 6-8 weeks, the 4-week card, 1 in 24 (escape) and 1 in 18 (debtor), ±3 / ±5 and their weeks, 1 in 5 and 1 in 3, half HP, foes +40% / +25%, −10 / −50 / −100%, 4 weeks. Claude's, unchanged and flagged: Raided's 8 weeks (point 16), the raid's take capped at the gold held (point 15), the Windfall Cart reading base WP at the rungs' world level (point 18), the ticket steps and tiers (D-1126). Claude's readings in the paper (no key reads them): one race a third and one gender half of the company, Worried's 5 weeks left, one region of six a card, the bare edge's 2.5 downs.

## For the designer

- **The director gives, a little:** about 1-2% of a tier's week. Good events come twice as often as bad ones at every tier, and the scary ones (3★ and up) about once in 20 weeks, flat from week 35. "Mostly scary late" needs a ramp by tier that no formula gives: your call (point 17).
- **The calm switches the bad events off altogether:** it fires after any injury, and a balanced quest (easy included) now costs about one. Keep it on injuries, or only after a lost quest or debt (point 13)?
- **Raids are a tax the table's company cannot fight:** a level up is ×1.45 the threat in T1, ×1.18-1.25 in T4 over the card's fights, under the loss line everywhere. And the 2-3× never bites in full: the raiders take the gold held, about a week's quest gold (15-18% of the progress from T2). Points 14 and 15.
- **Raided (−10 for 8 weeks) outlasts the 7-week raid clock:** a company leaving its raids is Raided for good, and at the walkthrough's thin margins that holds T1, T3 and T4 mercs' level-ups. Here is the point → Morale you asked for: −1 / −4 / −8 / −15 Morale in its first week at Lv 4 / 9 / 14 / 19. Shorten it (point 16)?
- **Fixed on paper:** the catastrophe rarer and later (week 35), the good +100% as common as the bad, Refugees from week 10, the escape 1 in 24 with the director's spacing, a debtor 1 in 18, the quest dangers pay their threat's share on one fight (Dread Fog +100%; foes +x now on HP only; on 2-3 fights it falls short, point 19), and the audit's catch: the paper had every quest at one fight, so T2-T4's pay and prices were low (a T4 level 217 → 101 weeks on the paper).

## Consequences

- `test/events.test.ts`: Dread Fog's condition `rewards: 1` (was 0.3), the gates' test at weeks 20 / 35 (was 15 / 20), both because R110 and R117 re-derive them.
- `test/events-part2.test.ts`: the debt collectors' golden counts [360, 26, 13] (was 24, 12) at 1 in 15 a week (R113).
- `test/relations.test.ts`'s seed-2 fixture (30 auto-played weeks) moves from its director's first changed draw (no Refugees before week 10): other ties (a rivalry at week 8, Quin Crane and Daphne Doukas); its Relations rows updated.
- The WP golden regenerated: first changes seed 1 week 9 start, 2 week 7 start, 3 week 6 start, 5 week 6 start (a draw before week 10 without Refugees), 4 week 49 done (a draw past a moved gate), 6 week 8 done (a regional danger's quest, its foes' hits no longer scaled); its header names them.
- The Events page's Event list (tools/event-list.py, rewriting docs/design/events.artifact.html's tab): Dread Fog's rewards +100%; the published page waits on a republish.
- E-0410: the closing audit's misses and their fixes.
