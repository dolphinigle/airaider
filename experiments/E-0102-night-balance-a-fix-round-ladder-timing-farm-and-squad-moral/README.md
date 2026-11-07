---
id: E-0102
title: Night balance A fix round: ladder timing, Farm and squad Morale, quest spread, XP pacing (E-0101 verification)
date: 2026-11-07
status: done
type: sim
question: An independent check of E-0101 (cdb40dd6) found four targets failing: the first Prestige rung paid in week 1, the early rungs bunched, Morale reached 0 only around week 10 to 17 so Lv 2 was not an early success and level pace lagged, and the taken quest win rates stayed 94 to 98%. Can retuning (numbers and auto-player policy, no probability labels) fix them with the balance.md pass lines still holding on 4 seeds x 120 weeks?
verdict: Mostly yes. Ladder rung 0 now pays in weeks 2 to 4 on 9 of 12 seeds (never week 1), rungs spread (medians 4 / 5 / 6 / 9 / 10 / 14); Morale 1.4 at week 5 and 2.2 at week 10 (was -1.7, -0.3), mean level 2.7 / 4.3 / 5.5 at weeks 10 / 20 / 30 (was 1.3 / 2.8 / 3.6; pre-stream 1.8 / 3.6 / 5.0); the board shows easy 90-95 / medium 64-76 / hard 45-61%. Still failing: the taken win rates (99 / 94 / 95%, a chooser takes the sure cards, the cards are bimodal), Morale-walled share 9% (line 10), and one stock pile of 11 weeks on one seed.
decisions: [D-0424]
commit: code/night-2026-11-07 (the commit that adds this record)
---

## Question

E-0101 (D-0422, D-0423) landed the Prestige ladder, a Morale step and a quest board spread, with every line passing but two. A zero-context verification on seeds 5 to 8 and a 24-week trace of seeds 9 to 14 found: held 26 in week 1 on every seed so rung 0 (22) paid the 3★ recruit ticket in week 1 (task: weeks 2 to 3, never from the starting baseline); rungs 1 to 4 all in one week then nothing for 5 to 9 weeks; median Morale -1.7 / -1.6 / -1.4 at weeks 1 / 5 / 10, so Lv 2 (Morale 0) was late and 4 to 7 of 7 to 8 mercs were Morale-walled in weeks 3 to 7; mean level 1.8 / 2.4 / 4.0 at weeks 10 / 20 / 30 against 1.8 / 3.6 / 5.0 before the stream; taken win rates easy 98 / medium 94 / hard 94%; Morale-walled share 9%. A result that fixes these without breaking the other pass lines would settle the stream; one that needs a structural change would go to the designer.

## Setup

Code: v5 on `code/night-2026-11-07`, AI off, starting at cdb40dd6, final at the commit of this record. Bench `npm run -s cli -- bench --seeds N --weeks 120 [--from S]` (profile spread). Scripts in `scripts/` (all take absolute paths into v5): `ladder.ts` (rung weeks, level, Morale, walled share over N seeds x W weeks, optional `--set`), `trace.ts` (per week held / in use / level / Morale / rungs), `staff.ts` (squad and Job staffing each week), `order.ts` (the week each building first stands), `cands.ts` (top auto-player candidates in a week), `jobs.ts` (mercs, Jobs and need scores in a week), `odds.ts` (shown odds per card by week band and the taken quests; takes `--set` and a HABITS override). Samples: `samples/bench-start-cdb40dd6-seeds1-4.txt` (the start, 14 minutes), `samples/bench-mid-seeds5-8.txt` (after the Farm and ladder changes, before XP), `samples/bench-final-seeds1-8.txt` (the final config, 8 seeds x 120 weeks, 34 minutes).

Findings that led to the changes (diagnosis by trace):
1. **Morale**: seeds 8 and 9 sat at Morale -2 for weeks 5 to 12 with a Mess Hall standing and a Cook working. Cause 1: the Mess Hall's first item is vegetables and the Farm (research 2 Prestige, build) came on 2 of 12 seeds by week 9: with no maker the Hall serves nothing. The auto-player scored a maker of a wanted good at 35 and took 45 per unbuilt building from it. Cause 2: the squad was chosen only by odds, so the Cook (a fighter or the only Cooking hand) left on a quest and Food went unserved (week 6 to 8 of seed 9: -2.4 for everyone).
2. **Prestige**: held is lumpy (a Library 26 to 28 in week 1; the second Prestige source adds 30 to 45; the first rungs were 22, 33, 44, 56, 70 so a lump swept four).
3. **Quests**: card odds were bimodal at every setting tried; a larger luck factor (`formSpread` 0.45 and 0.7) and smaller Weak / Resist swings (1.3 / 0.7) did not flatten it, and `HABITS.minWin` 0.6 / 0.5 / 0.4 changed nothing (no cards lie between).
4. **Seed 1 dead end** (first two 8-seed runs with a stronger Morale gate): held level with in use (407 against 404) from week 28 on, 12 mercs, 110,161 gold at week 120, stock pile 29 weeks, gap 52%: the only Leadership and Lore holders were the top fighters on every squad, so the Guild Hall and the Museum stood idle and Prestige could not grow (rooms and tier steps cost Prestige).

Changes (D-0424, each cites its BT item): ladder `first` 32 and `afterFirst` 16 (rung 1 at 60, then 72, 86, 101 ...); policy: `starvesNeed` (research and build score 99 for the maker of a good the built Mess Hall's first item lacks, no unbuilt penalty), `awayCost` in the squad value (0.12 per need left unserved, 0.1 x the Prestige share lost), `idlePrestigeJobs` (0.25 per Prestige Job whose every possible worker is on the squad, while free Prestige is under 5% of held), `ladderPushRungs` 2 to 1; params: `morale.forLevel` Lv 10 to 13 12 / 21 / 30 / 41 (were 11 / 18 / 26 / 36), Lv 15 to 17 60 / 73 / 87 (were 58 / 71 / 84); `roster.workXp` 10 to 15, `questXp` x1.5 (30 / 45 / 68), `traineeXp` 30; `quest.difficultyThreat` medium 0.94, hard 0.92 (were 1 / 0.95). Not changed: probability labels, `formSpread`, `HABITS.minWin`, the anchors, D-0390's bar.

## Result

**Opening (12 seeds x 24 weeks, `ladder.ts`, final config).** Rung 0 (3★ recruit) pays in week 2 on 5 seeds, 3 on 1, 4 on 3, 5 on 1, 8 and 9 on two (the second Prestige source waits on hands); never in week 1 (held 26 on every seed). Median rung weeks 4 / 5 / 6 / 9 / 10 / 14 / 15 / 17 for rungs 0 to 7 (cdb40dd6: 1 / 3 / 3 / 3 / 3 / 8 / 11 / 12). Mean level at weeks 5 / 10 / 20 1.56 / 2.77 / 4.55; mean Morale 0.6 / 2.6 / 9.1; Morale-walled share over the 24 weeks 18%.

**Bench, 8 seeds x 120 weeks, medians over seeds** (cdb40dd6 seeds 1 to 4 in brackets; the pre-stream baseline of E-0101 in braces):

| | final | cdb40dd6 | pre-stream |
|---|---|---|---|
| mean level at wk 5 / 10 / 20 / 30 / 60 / 120 | 1.8 / 2.7 / 4.3 / 5.5 / 8.6 / 11.6 | 1.1 / 1.3 / 2.8 / 3.6 / 6.9 / 10 | - / 1.8 / 3.6 / 5.0 / - / - |
| median Morale at wk 5 / 10 / 20 / 30 | 1.4 / 2.2 / 7.5 / 14.2 | -1.7 / -0.3 / 3.6 / 5.2 | -1.8 / 1.4 / 6.2 / - |
| Morale level supported, wk 5 / 10 | 2.3 / 3.8 | 1.2 / 1.3 | - |
| held at wk 5 / 10 / 20 / 60 / 120 | 46 / 93 / 191 / 876 / 1,437 | 71 / 109 / 164 / 722 / 1,332 | 60 / 85 / 156 / 630 / 1,073 |
| Morale-walled share by seed | 9 / 10 / 10 / 10 / 8 / 9 / 6 / 11% (mean 9.1) | 7 / 10 / 7 / 12% | 7% |
| top wall share by seed (line 60) | 43 / 54 / 59 / 55 / 60 / 50 / 59 / 53% | 61 / 47 / 58 / 56% (seeds 1 to 4) | 40 / 67 / 50 / 57% |
| gap < 4 weeks in weeks 1-120 | 88 / 84 / 94 / 87 / 93 / 89 / 95 / 92% | 99 / 86 / 95 / 85% | |
| longest pile (stock) | 4 / 2 / 1 / 2 / 1 / 11 / 1 / 3 weeks | 1 / 3 / 1 / 3 | |
| no-progress weeks / longest drought | 1 of 960 / 4 | 2 of 480 / 1 | |
| deaths in 960 seed-weeks | 19 (1 / 1 / 3 / 2 / 1 / 7 / 2 / 2 by seed) | 6 in 480 | |

**Board odds** (shown odds of the squad a player would send, mean over cards; weeks 1-10 / 11-25 / 26-40 / 41-80 / 81+): easy 90.5 / 95.4 / 93.2 / 94.9 / 93.3%; medium 64.3 / 70.9 / 73.7 / 75.5 / 74.1%; hard 44.8 / 54.2 / 60.8 / 57.4 / 55.7% (cdb40dd6 on the same bands, seeds 1 to 4: medium 77 / 79 / 61 / 69 / 62, hard 35 / 56 / 53 / 57 / 52; the verifier on seeds 5 to 8: medium 74 / 71 / 50 / 60 / 63, hard 51 / 41 / 33 / 44 / 42). Cards stay bimodal: hard weeks 41-80 46% at 90%+, 35% under 30%, 19% between. **Taken** (960 seed-weeks): easy 225 at 99%, medium 228 at 94%, hard 502 at 95%, wipes 27, downs per run 0.1 / 1.3 / 2.0 for easy / medium / hard on the shown odds.

**Ablations that did not help the taken spread (4 seeds x 40 weeks, `odds.ts`):** `fight.formSpread` 0.5 / 0.7 (hard still 20 to 48% at 90%+ and 20 to 50% under 30%), `fight.typeWeak` / `typeResist` 1.3 / 0.7, `quest.levelOffset` hard 2 (hard 18% at weeks 26-45), `HABITS.minWin` 0.5 and 0.4 (identical to 0.6: no cards between), threat steps (the board mean moves by about 6 points per 0.03 and the taken rate stays at 90 to 97%).

**XP.** At the start of this round (12 seeds x 30 weeks) workXp x1.3 moved the week-20 level by 0.15 and the Morale-walled share by 0.7 points; once Morale is no longer the wall (Farm, Cook at home) the XP numbers pace the levels: x1.5 gave 2.71 to 2.95 at week 10, 3.63 to 4.02 at week 20 and the walled share 9.0 to 11.3% over the first 60 weeks (8 seeds x 60 weeks). The earlier "excess XP is lost" loss at weeks 5 to 15 is mostly the Morale wall of the opening, now gone, plus the 28 XP a week of excess (D-0390's bar) that x1.5 refills.

**Failure the fix round found and fixed (seed 1):** see Setup 4. After `idlePrestigeJobs` seed 1 held 928 at week 48 (was 405 at week 60) and ended at Prestige 1,761, gold 5,164, wall 43%.

## Verdict

The failed targets were mostly policy, not numbers: the auto-player left the Mess Hall without a Farm and sent the Cook on quests, so the Morale supply that BT-002 gates arrived at weeks 7 to 17; fixing both moved Morale from -1.7 to +1.4 at week 5 and the mean level at week 20 from 2.8 to 4.3 without touching an XP bar; XP x1.5 and the Lv 10 to 17 gates then rebalanced the Morale / XP wall. The ladder is delayed to weeks 2 to 4 and spread. The board spread holds (easy 90-95 / medium 64-76 / hard 45-61%). **Not fixed by numbers:** the taken win rates (94 to 99%): cards are bimodal for every setting tried, so a chooser that takes the best likely win takes sure cards (46% of hard cards in weeks 41-80 are 90%+); making them near the aim would need a card model with fewer decisive outcomes (a combat redesign), not a threat change; left for the designer's read of the displayed spread ("24 of 24 sims won" is shown when it is). **Still short:** the Morale-walled share 9.1% (line 10; per seed 6 to 11%, run4's 11% was a different policy) and seed 6's stock pile of 11 weeks (line 10). The currency wall passes (60% at its highest, seed 5).

## Next

Designer: whether the board spread reads right in play; whether the taken rates need a combat change (BT-004 is left alone). Open for the balancer: the Morale-walled share (+1 point: gates Lv 5 to 8 or Lv 11 to 17 a little higher), the Leadership / Lore skill supply for the Prestige buildings (a Prestige building needs a rare skill: a trained second holder, the Training Ground, is the natural fix), and the Prestige-bound mid game of any roster with few mercs.
