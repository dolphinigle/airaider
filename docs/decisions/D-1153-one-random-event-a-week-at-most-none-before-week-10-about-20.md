---
id: D-1153
title: One random event a week at most, none before week 10, about 20% of weeks none; raids from the Prestige held at Lv 6 or in debt; a lost raid takes 2x its pay; faction events only once the Embassy stands
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # the design is the designer's (D-1103 points 635, 637, 638, verbatim below); how the engine and the paper do it is Claude's
supersedes: []
amends: [D-1126, D-1127, D-1129, D-1131]
superseded-by:
evidence: []
sources: []
---

## Context

The designer, playing, saw two events in one week (Thaw Roads and Scarecrow Toppled): the director kept D-0406's two independent rolls a week (bad 0.3, good 0.45) and D-1127 added a third for company mood, so a week could deal up to three random events, from week 3 (scripted weeks 3 and 5, rolls from week 6). The designer's rulings, verbatim (D-1103 points 635, 637, 638):

- "i notice events sometimes two in one week, e.g., thaw roads and scarecrow toppled. dont we only want one per week in general? duplicates only happen for things like event that resulted from something you did?" and "yes one random event a week AT MOST. sometimes can be no events too (liek 20% of the time or something?) -- also events should only start from like week 10." Then: "faction reward events also unaffecte".
- "raids should only happen from T2 OR if you have negative favor. early raids too devasataing", then "raids should only start at certain prestige" / "that roughly correspond to level 6 mercs".
- "losing a raid should be 2x its pay".

## Decision

### 1. The director: one random roll a week (point 635)

`events/director.ts drawWeek`: before `P.events.firstWeek` (10) no random event. From it ONE roll a week: with `P.events.noEventShare` (0.2) no event; otherwise one, its side picked by `P.events.sides` among the sides that have an event to deal: bad 0.3 and good 0.45 (D-0406's two roll chances, kept in their ratio) and company mood 0.2 (D-1127's mood roll, split good/bad by `mood.goodShare` 0.5). The bad side is out within its 2-week spacing (mood events never count in it, as before), and a side whose pool has nothing that fits is out; then a type by the side's weights (no "none" entry any more: the none is the 20%), then a target by fit, the gates (`minWeek`, the ones past week 10 kept), cooldowns and the one-target-a-week rule as before. A milestone still takes its target first.

Deleted: D-0406's scripted good event in week 3 and bad in week 5 (`firstGoodWeek`, `firstBadWeek`, `rollsFrom`), the two rolls' `perRollChance` (now `sides`) and `noneWeight`, the forced good event on the third quiet week (`spacing.maxQuietWeeks`: with 80% a week three quiet weeks run 1 in 125), `mood.chance` (now `sides.mood`).

**Which pools are random (the one roll) and which are caused (on top, uncapped):**

| The one roll (at most one a week, from week 10) | Caused, on top (any week, uncapped) |
|---|---|
| production (91: ±10/50/100% a built building's goods, the 4½★ catastrophes) | threat cards: raids, debt collectors, the escape's card, and their consequences (Raided, the escaped unit) |
| needs (18: drain, met free; the thralls' three) | milestones (The Inn Opens, The Warehouse Opens, The Embassy Opens) |
| quests (14: Blood Moon, Dread Fog, the six regional dangers and six boons) | the calendar (Winter Comes, Spring Returns, The New Year) and the year-of-service notices |
| the Market and visitors (12: Market Closed, the Windfall Cart, the free tickets, Refugees) | faction standing notices, relation events between factions (D-1124), the factions' reward events (lane rewards and gifts, favour steps; "faction reward events also unaffecte") |
| the escape attempt (D-1127: it shares the bad pool by the designer's point 487; its card then is a threat) | relationship notices (D-1123), solo merc moments, the moment of the week |
| company mood (9: Lights in the Sky ... The Dread Hum) | rumours: each bad event's forecast, tied to the one event it announces (posted only for an event drawn, so it never adds one) |

### 2. Raids from the Prestige of Lv 6, or in debt (point 637)

`events/threats.ts threatStart`: the bandits' clock deals a raid only while the Prestige held (rungsReached's read: `max(held, homeHeld)`) reaches `P.threats.raidFromHeld`, or while any faction's favour is below 0. Its first raid comes the week it first runs, then every 10-14 weeks as before; a week neither holds deals none (a raid due waits until one holds again). Debt Collectors (a faction at −10 or below, 1 in 15 a week) are unchanged. `raidFromHeld` is the paper's: the Prestige the Core Balancing Table holds at Lv 6, the T1 peak (principle 12, a jump level), rounded down so the table's company at Lv 6 meets it: **73** (the table reaches Lv 6 at week 29). Was the third Prestige rung (`raidFromRungs` 3: 43 held, about week 9).

### 3. A lost raid takes 2x its pay (point 638)

`P.threats.raidTake` 2 (was [2, 3], rolled per raid): left or lost, the raiders take 2 × the card's value in gold, into debt when the gold held is short (point 515, unchanged). `raidTake(q)` replaces `takeRange(q)`; the card reads "the raiders take 36 gold (2x its pay)" in both UIs (`threatStakes`, shared); the auto-player counts the same take.

### 4. The paper (balance.md R111-R116, the events block; derive, never invent)

- **R111** in closed form: from week 10 an event at e = 0.8; on a week the bad side is open it deals bad at pb = e × 0.3 ÷ 0.95 = 0.253, the week after a bad event is shut, so bad events come at pb ÷ (1 + pb) = **0.20** a week, good **0.41** and mood **0.18** (0.79 in all). Was bad 0.22, good 0.47-0.52, mood 0.2 from week 6. The director's net: **+0.38 / +1.14 / +2.25 / +3.81 WP a week** at T1-T4 (3.7 / 1.2 / 0.7 / 0.5% of the company's week; was +0.44 / +1.32 / +2.61 / +4.48). 3★+ bad events still about 1 in 20 weeks from T2.
- **R112** the escape: w = r W0 ÷ (1 − r), r = (1 + pb) ÷ (24 pb), W0 26.88: `events.weights.bad.escape` **6.26 → 7** (6.26 was the two rolls' formula with c 0.3 and the none weight 2; on the one roll it would come about 1 in 26). The other weights (R110's star scheme) are relative within a pool and do not move.
- **R114** raids: the clock at `threats.raidFromHeld` **73** (the table's held at Lv 6, week 29), the take 2× (RAID_TAKE): answer at every tier; a raid costs 1.6 / 26.8 / 118.0 / 292.5 WP, **0.13 / 2.23 / 9.83 / 24.38 WP a week** (1.7 / 8.2 / 13.7 / 13.8% of the progress; was 0.11 / 2.68 / 11.72 / 28.16 at 2.5× from week 9). The T1 raid's card at Lv 6 (was Lv 4).
- **R115, R116** read their T1 row at Lv 6, the first raid's level (Raided −1 every week, 25% of the step, holding no level-up); company mood 0.18 a week, still −0.03 points a merc-week.
- Tunables (the designer's targets, `tools/balance/tunables.mjs`, "Who sets each tunable"): `NO_EVENT_SHARE` 0.2, `FIRST_EVENT_WEEK` 10, `RAID_TAKE` 2, written to `events.noEventShare`, `events.firstWeek`, `threats.raidTake` by `writes.mjs`, with the derived `events.weights.bad.escape` and `threats.raidFromHeld`. R111 and R114 check them.
- **The apply was filtered to these five keys.** `balance-apply --dry-run` also moves `start.gold` 150 → 1215 and `start.stock`: the parked temporary opening (D-1103 points 623, 625: the playtest's opening stays in params until the designer rules), not this pass's; left as written. `--check --fresh` after: only that `apply` line. `--doc` regenerated only the events and tunables blocks (the opening, walkthrough and simulation blocks would move with point 625's parked opening).

### 5. Faction events only once the Embassy stands (point 645)

The designer, verbatim: "faction events should only proc after you build embassy". Checked which faction events could fire before the Embassy: only the relation events between factions (D-1124: `factions/relations.ts relationWeek`, on their own dice, posted as news and a 3★ headline "before the Embassy too"). Everything else was already gated by `factionsOpen` (the Embassy built): favour moves only through `addFavour` and the Embassy's tiles, `factionWeek` (decay, the lanes' rewards and gifts) and `standingWeek` (standing, out of favour, in debt, settled) return at once without it, and the board's faction deals need favour 10. So `relationWeek` now returns nothing before the Embassy (no forecast, start or end; the paper's Abroad reads "All quiet"; the Worried solo moment, which needs a war, waits with it). With no Embassy no favour moves, so no faction can fall below 0: point 637's debt route and the Debt Collectors cannot happen before the Embassy, and nothing changes for them. Test: `test/faction-deals.test.ts`, no relation event and no factions post in 400 weeks on 6 seeds without the Embassy, then they come once it stands; the relation test builds the Embassy first (its draws unchanged: the relations' own dice). The WP golden did not move (no seed's 60 weeks felt a pre-Embassy relation event in its snapshots).

### Claude's choices

1. The sides' weights are the old roll chances (0.3 : 0.45 : 0.2), not their effective rates with the none weight (which moved with each week's pool): one number each, the brief's "keeping their ratio".
2. A shut or empty side gives its share to the others (the week still deals at 80% when anything can), so the designer's 20% holds; the bad side's spacing then leans those weeks good.
3. The forced good on the third quiet week is deleted (one rule fewer; the 20% wants quiet weeks).
4. The escape attempt stays in the one roll (the designer's point 487 "share pool with the other events"); its card, once dealt, is a threat and comes on top.
5. The raid clock's held read is rungsReached's (`max(held, homeHeld)`); in T1 a debt opens it only while it lasts.

## Consequences

- Text UI and web: nothing new; the week's Paper reads right with zero or one random event (seed 1: week 9 Winter Comes only, week 10 Overgrowth, week 11 Wandering Sellsword with a solo moment beside it; a week with nothing reads "A quiet week: no headlines.").
- Design pages: balance.md R111-R116 and the events and tunables blocks, section 6 point 13 and 15; events.md (the schedule, the knobs); the Events page (the director row, the raid clock and cost, the Notes, the Event list's Raided row via tools/event-list.py; the published page waits on a republish); ARCHITECTURE.md's events row.
- Tests (`test/events.test.ts`, `key-events.test.ts`, `events-part2.test.ts`; the pinned ones say why, citing point 635, 637 or 638): no random event before week 10 (20 seeds; Winter Comes still at week 9, every rumour for week 10 or later); at most one random event a week, company mood included, the bad spacing kept (6 seeds x 200 weeks); the no-event share 0.17-0.23 over 20 seeds x 151 weeks, and bad, good and mood within the paper's closed form (a statistical unit test of the roll, not a balance run); a milestone fires before week 10 with no random event and from week 11 on top of at most one; the played flow (seed 4 to week 16) and determinism (seed 9 to week 20); company mood's golden counts 51 / 50 in 564 weeks from week 10 (was 64 / 50); raids: none under the held of Lv 6 with no faction below 0 (20 seeds, weeks 2-40), a faction at −1 opens the clock in T1 and paid back it stops, a debtor's −9.5 now brings bandit raids (was no threat at all), the take exactly 2x (36 gold on the pinned card, was 42 rolled in 36-54).
- Seeded fixtures moved, each checked to its first change: `chronicle.test.ts` (seed 7: week 3's Dry Logs gone, 13 entries, m1's 9 memories); `relations.test.ts` (seed 2's company from week 3: Gareth Blackwell joins the ties, a romance at week 29, m1's rows). The WP golden regenerated: every seed's first change is the director's week-3 scripted good event gone (seed 1 week 3 start, 2 week 3 done, 3 week 3 end, 4 week 3 done, 5 week 3 end, 6 week 5 done: its week-3 regional boon touched no card); no seed stuck. On the base tree seed 1's week 12 had three random events (a regional danger, a Work Yard +50% and Grey Week); on this tree none of the six seeds has more than one in weeks 10-12.

