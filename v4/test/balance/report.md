# Balance pass (step 5 prep, 2026-10-25)

Working numbers only; designer numbers are proposals (P1-P6). Tools: test/balance/run.ts (campaign tally), quests.ts (quest bench), fights.ts, htd.ts (hits-to-down), out/ (results).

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

## Foe hit at expected CON (D-0217), 2026-10-25

**Method.** Same tools as above, plus a new `test/balance/htd.ts` (hits-to-down: 400 generated mercs per level, mean max HP and CON vs `foeHit`). Campaign 12 seeds × 20 weeks; bench n = 50 at `--levels 1,3,5,8,10`, and n = 100 at Lv 7, 9, 10 to check the top. The baseline is the current code with `--set mercExpectedConPerLevel=0`, which makes the foe hit the old CON-10 one; its bench reproduces the D-0213 tables exactly, so D-0215/D-0216 don't move the bench.

Outputs: `out/fh-d0217.txt/.json` and `out/fh-base-con10.txt/.json` (campaign), `out/Q-fh-d0217-levels.txt` and `out/Q-fh-base-con10-levels.txt` (bench), `out/Q-fh-d0217-hi100.txt` (Lv 7/9/10, n 100), and `out/Q-fh-d0217.txt` (bench at the default plan).

**Hits-to-down now holds at 4.5-4.8 at every level** (htd.ts, all 10 levels: 4.57 4.54 4.63 4.54 4.71 4.65 4.66 4.72 4.77 4.62). The measured CON slope is about 0.46 a level, so the working 0.45 stays.

| level | 1 | 3 | 5 | 8 | 10 |
|---|---|---|---|---|---|
| mean merc CON (expected) | 10.1 (10.0) | 11.0 (10.9) | 12.2 (11.8) | 13.6 (13.2) | 14.2 (14.1) |
| mean merc HP | 30.2 | 39.9 | 51.3 | 69.7 | 81.4 |
| foe hit, D-0213 → D-0217 | 6.6 → 6.6 | 7.9 → 8.6 | 9.2 → 10.9 | 11.2 → 14.8 | 12.5 → 17.6 |
| hits-to-down, D-0213 → D-0217 | 4.6 → 4.6 | 5.0 → 4.6 | 5.6 → 4.7 | 6.2 → 4.7 | 6.5 → 4.6 |

| measure | HP scaling (D-0213) | CON-10 baseline, current code | D-0217 |
|---|---|---|---|
| Campaign win: Short / Medium / Long | 83 / 71 / 9% (n 133 / 42 / 11) | 81 / 73 / 10% (n 139 / 33 / 10) | 78 / 70 / 0% (n 146 / 33 / 7) |
| Campaign win by tier 1 / 2 / 3 / 4 | 70 / 93 / 50 / 63% | 69 / 90 / 47 / 65% | 69 / 86 / 43 / 65% |
| Campaign hallway win, squad Lv 1-3 / Lv 4-6 | n/a | 92 / 94% | 88 / 97% |
| Bench win: Short L1 / L3 / L5 / L8 / L10 | 86 / 90 / 94 / 98 / 98% | 86 / 90 / 94 / 98 / 96% | 86 / 90 / 88 / 96 / 92% |
| Bench win: Medium L1 / L3 / L5 / L8 / L10 | - / 68 / 78 / 78 / 74% | 64 / 68 / 78 / 80 / 78% | 64 / 62 / 64 / 62 / 40% |
| Bench win: Long L1 / L3 / L5 / L8 / L10 | - / - / - / 32 / 26% | 8 / 20 / 6 / 32 / 30% | 8 / 14 / 4 / 12 / 4% |
| Bench win, n 100: Short / Medium / Long at L7, L9, L10 | | | 84, 83, 86 / 64, 56, 49 / 9, 3, 2% |
| Death's Door per bench quest: Medium L5 / L10 | 0.52 / 0.54 | 0.50 / 0.48 | 0.98 / 1.58 |
| Deaths per 10 weeks | 0.6 (14) | 0.6 (15) | 0.5 (11) |
| Death's Door entries (campaign) | 100 | 99 | 104 |
| Stress mean, weeks 5 / 9 / 13 / 17 / 20 | 24 / 43 / 49 / 54 / 55 | 26 / 47 / 54 / 55 / 53 | 28 / 54 / 59 / 61 / 64 |
| Mercs at 100 stress (mean), week 20 | 0.3 | 0.3 | 0.5 |
| Campaign rounds: hallway / room / boss | 3.3 / 3.3 / 3.2 (boss n 6) | 3.4 / 3.3 / 3.2 (n 6) | 3.3 / 3.1 / 4.0 (n 3) |
| Bench rounds: hallway / room / boss (L1-10) | | 3.4 / 3.7 / 5.4 | 3.4 / 3.6 / 4.2 |
| Quest income per week | 52 | 49 | 47 |
| Weeks skipped | 23% | 24% | 23% |

**Reading:**
- **The level drift is gone.** Short sits at 86-96% and Medium at 62-64% from Lv 1 to Lv 8, close to the pre-D-0213 balance pass. Death's Door per Medium quest is back near 1.
- **The campaign barely moves.** Its squads are Lv 1-6, where the change is 0-18% more foe damage. Stress runs a little higher from week 9 (54 vs 47), and Long found no win in 7 tries (n too small to read).
- **Medium still slides at Lv 9-10** (64% at Lv 7, 56% at Lv 9, 49% at Lv 10; n 100), and Long falls to 2-4% there. Hits-to-down is flat, so the cause is elsewhere. Hallways run longer at the top (3.2 rounds at Lv 5, 3.7 at Lv 10), which points at foe HP (E-0012's `LEVEL_TABLE` M and the 1.5% slope) outgrowing merc damage at Lv 9-10. The pre-D-0213 balance pass had the same dip (Medium L10 42%). No campaign squad reaches Lv 7+ within 20 weeks.
- **Long is back to about 5-10%** at every level, so P1 stays open.

**Changes: none.** The 0.45 slope matches the measured CON. `packBudget`, `bossEscort` and the stress sizes are not what drives the Lv 9-10 dip, and changing them would move every level. Proposal P8 for the designer: look at foe HP at Lv 9-10 (the slope or the top of `LEVEL_TABLE`) when the campaign reaches those levels.
