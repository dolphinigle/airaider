# Balance pass (step 5 prep, 2026-10-25)

Working numbers only; designer numbers are proposals (P1-P6). Tools: test/balance/run.ts (campaign tally), quests.ts (quest bench), fights.ts, out/ (results).

(The original body of this report was overwritten in commit 6f61fe5 by a paste of the GUI review, which lives in test/ux-review.md. The balance-pass results are in out/before.txt, after.txt, Q-before.txt, Q-after.txt, and the summary is in NOTES.md "Balance pass".)

## HP scaling (D-0213), 2026-10-25

**Method.** I ran the same tools on the new HP rules (12 seeds × 20 weeks; quest bench n = 50) and on a clean copy of HEAD 033ed07 (the old HP rules). On HEAD the runs reproduce the balance pass's "after" column exactly. New tool splits:
- run.ts splits fights by the squad's mean level at round 1.
- quests.ts prints rounds per kind and level, and takes `--levels 8,10` to bench high levels.

Outputs:
- `out/hp-d0213.txt` and `.json` (campaign)
- `out/Q-hp-d0213.txt` (bench at the default levels)
- `out/Q-hp-d0213-high.txt` (bench at Lv 8 and 10)

**Hits-to-down** is a generated merc's mean max HP divided by the foe's standard hit, over 400 mercs per level. It held at about 4.5 at every level before; now it climbs with level:

| level | 1 | 3 | 5 | 8 | 10 |
|---|---|---|---|---|---|
| merc HP, before → after | 30 → 30 | 33 → 40 | 36 → 51 | 40 → 69 | 43 → 82 |
| foe hit, before → after | 6.6 → 6.6 | 7.2 → 7.9 | 7.9 → 9.2 | 8.9 → 11.2 | 9.6 → 12.5 |
| hits-to-down, before → after | 4.6 → 4.6 | 4.6 → 5.1 | 4.6 → 5.5 | 4.5 → 6.2 | 4.5 → 6.5 |

Why: the foe hit follows the merc HP at CON 10, but a generated merc's CON rises with level (10.2 at Lv 1, 14.3 at Lv 10). At 10% a point, that adds about 40% HP at Lv 10. The ratio is 4.55 × (1 + 0.1 × (mean CON − 10)), so the per-level 3 drops out of it. Before, the foe hit followed a measured average merc HP that already included the CON growth.

| measure | before (balance pass "after") | HP scaling (D-0213) |
|---|---|---|
| Campaign win: Short / Medium / Long | 80% / 69% / 13% (n 111 / 52 / 15) | 83% / 71% / 9% (n 133 / 42 / 11) |
| Campaign win by tier 1 / 2 / 3 / 4 | 74 / 88 / 55 / 59% | 70 / 93 / 50 / 63% |
| Bench win: Short L1 / L3 / L5 | 86 / 90 / 86% | 86 / 90 / 94% |
| Bench win: Medium L3 / L5 | 62 / 48% | 68 / 78% |
| Bench win: Long L4 / L6 | 14 / 6% | 18 / 22% |
| Bench win, high levels: Short / Medium / Long at L8, L10 | 86, 92 / 58, 42 / 16, 8% | 98, 98 / 78, 74 / 32, 26% |
| Deaths per 10 weeks | 0.6 (14) | 0.6 (14) |
| Death's Door entries (campaign) | 111 | 100 |
| Death's Door per bench quest: Medium L5 / Medium L10 | 0.94 / 1.40 | 0.52 / 0.54 |
| Stress mean, weeks 5 / 9 / 13 / 17 / 20 | 22 / 32 / 52 / 60 / 68 | 24 / 43 / 49 / 54 / 55 |
| Mercs at 100 stress (mean), week 20 | 1.3 | 0.3 |
| Campaign rounds: hallway / room / boss | 3.2 / 3.2 / 3.7 | 3.3 / 3.3 / 3.2 (boss n 6) |
| Campaign hallway rounds, squad Lv 1-3 / Lv 4-6 | 3.3 / 2.9 | 3.5 / 3.1 |
| Campaign room rounds, squad Lv 1-3 / Lv 4-6 | 3.1 / 3.3 | 3.3 / 3.3 |
| Bench rounds: hallway / room / boss (L1-6) | 3.2 / 3.5 / 3.9 | 3.2 / 3.6 / 4.5 |
| Bench rounds, high levels: hallway / room / boss (L8-10) | 3.6 / 3.8 / 4.9 | 3.7 / 4.1 / 6.2 |
| Quest income per week | 50 | 52 |
| Gold mean, weeks 9 / 15 / 20 | 33 / 66 / 80 | 39 / 67 / 62 |
| Weeks skipped | 26% | 23% |

The campaign reaches no Lv 7+ squad within 20 weeks, so levels 7-10 are read from the bench only.

**Reading:**
- **The campaign is about the same.** Its squads are mostly Lv 1-6, where the drift is small.
- **Win rates rise with level.** On the bench, Medium goes from 48-55% to 73-78% from Lv 5 up. Short reaches 98% at Lv 8-10, so it no longer poses a threat there.
- **Fight length barely moves**, because merc damage and foe HP are unchanged. The exception is bosses, which last longer (bench 3.9 → 4.5 at Lv 4-6, 4.9 → 6.2 at Lv 8-10) because squads now survive to finish them.
- **Long improves**: 10% → 20% on the bench, 12% → 29% at Lv 8-10. It is still far below the other lengths (P1 stays open).

**Changes: none.** The drift comes from the designer's rule that the foe hit follows the CON-10 merc HP, and no working number fixes it without breaking something else:
- **Per-level 3:** cancels out of hits-to-down, so changing it does nothing to the drift.
- **CON 10%:** going to 5% would halve the drift, but it breaks D-0213's "a tank about twice a caster".
- **packBudget:** raising it would make low levels harder too.

Proposal P7 for the designer: foe hit = 0.22 × the merc HP at the level's expected CON (10 + about 0.45 × (level − 1)). That keeps hits-to-down at about 4.6 at every level, as D-0213 intends. The alternative is to accept that late fights get easier, as a felt reward for levelling.
