---
id: E-0189
title: Held-out re-bench on seeds 111-118 of the pressure stage (the five targets and every pass and survival line)
date: 2026-11-11
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: On held-out seeds 111-118 (never tuned on), does the pressure build at 263a78fe (world level D-0521/D-0522, forLevel Lv 10-13 18/27/35/42 and wagePerLevel 0.06, D-0526) meet the five pressure targets and every balance.md pass and survival line, for the normal player and the quest, requests and ignore profiles?
verdict: "Mixed on held-out 111-118. Pass: wages 28% of quest pay after week 120, need chains 71-77% of the hands, fighters Morale-walled 10-16%, first rung weeks 2-4 on 7/8, deaths 2.2 per 100 weeks, starters 16/24, every bench pass line (normal), BT-009 (quest spec 817 vs spread 804 g a week). Fail: the Morale gate 22% in weeks 31-60 and 51-52% in weeks 151-240 (late Morale 68-84 here against 97-136 on the tuning seeds); idle gold over 2000 in 18% of weeks after 120 (6% measured over 2 weeks of income); rungs within 10% of the baseline on 6/8 (111 at 76%, 113 at 85%); the ignore profile ahead at week 120 on 2/4 and rich and idle (19-39% idle weeks 31-120); the goal-short-of-gold line fails one seed in the quest and two in the ignore profile. Hungry merc-weeks (76, five whole-roster single weeks) traced to fedShare 0.6 against a two-item Food basket with one item thin; fix round fedShare 0.5 (D-0530): 0, every other number identical."
decisions: [D-0530]
commit: code/pressure 263a78fe (the baseline for the rungs line: 23bdc7f1, the post-world-level code before D-0526); fix round with --set food.fedShare=0.5, then written to params.ts (D-0530)
---

## Question

The pressure stage tuned on seeds 1-8 (E-0180, E-0183). The last Fable lever advice was STOP, so no number moved before this bench: it is the honest check on seeds the tuning never saw. The targets (pressure-design-2026-11-10.md, the steer): (1) the Morale gate share 25-40% in every 30-week band from week 31, fighters Morale-walled under half; (2) need chains hold a real share of the home hands late, 0 hungry merc-weeks after week 12; (3) wages 25-30% of quest pay in weeks 121-240; (4) idle gold over 2000 under 5% of weeks after week 120 and the goal short of gold in over 60% of weeks 13-120; (5) every balance.md pass and survival line (rungs at week 120 within 10% of the post-world-level baseline, first rung weeks 2-4 on >= 6 of 8, deaths <= 2.5 per 100 weeks, starters alive >= 14/24 at week 120, no band rich and idle).

Expected from E-0183 r2b: target 1 fails in weeks 31-60 only (about 20%), target 3 borderline (23-25%), target 4's idle line fails late (about 28%), the rest pass. A result far from that (a gate outside 25-40 from week 61, deaths over 2.5, first rung outside 2-4 on 3+ seeds) would mean the tuning fit seeds 1-8 and not the game.

## Setup

Serial under the heavy-process lock, AI off, `--dump` on every run (D-0524 fields), read by `summarize.mjs` (E-0183's, extended: any seed set, the baseline's rungs from its own run, idle gold also measured as gold over max(2000, 2 weeks of income) with income the trailing 8-week mean quest pay, quest wins by band, the hungry weeks listed):
- `run.sh`: normal (the default spread profile) seeds 111-114 x 240; the baseline 111-118 x 120 on 23bdc7f1 (`git archive 23bdc7f1 v5` into the scratchpad, node_modules symlinked); normal 115-118 x 120; `--profile quest` 111-114 x 120. run.sh was stopped there (its last step, normal 115-118 x 240, dropped for time: the 240-week reads are 111-114's); `rest.sh` ran `--profile requests` and `--ignore` on 111-114 x 120, then `fix.sh`.
- `fix.sh` (the fix round, D-0530): the same seeds with `--set food.fedShare=0.5` (111-114 x 240, 115-118 x 120).
- By hand, the CLI on seed 113 (save in the scratchpad `e0189/g.json`): `auto --weeks 1` one week at a time for weeks 1-12 and 100-119 with the Week plan shown before each, weeks 13-99 auto. Traces of the hungry weeks: seed 114 weeks 20-22, seed 113 weeks 57-59.

The bench is deterministic: seeds 111-114's first 120 weeks are the same in the 120 and 240-week runs. Tables in `samples/*-summary.txt` (normal, base, quest, requests, ignore, fed05).

## Result

No STUCK, NaN, crash or error line in any run. 0 leaves over Food or Drink in every run. Speed 125-325 s per 100 weeks.

**Targets by 30-week band, normal player** (seeds 111-118 to week 120, 111-114 after; baseline = 23bdc7f1 on 111-118 x 120; hungry after the fix round in brackets):

| band | at gate (25-40 from wk 31) | baseline | fighters walled (<50) | need hands | hungry merc-wk >12 (0) | wages / quest pay (25-30 late) | idle >2000 (<5 late) | idle > 2 wk income | goal short of gold (>60) | quests won | deaths / 100 wk |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1-30 | 34% | 34% | 26% | 77% | 24 [0] | 15% | 0% | 0% | 56% | 92% | 0.4 |
| 31-60 | **22%** | 16% | 14% | 77% | 12 [0] | 19% | 2% | 2% | 71% | 97% | 1.7 |
| 61-90 | 31% | 27% | 13% | 73% | 0 | 23% | 4% | 3% | 83% | 95% | **5.4** |
| 91-120 | 36% | 34% | 16% | 73% | 20 [0] | 30% | 4% | 2% | 88% | 94% | 1.3 |
| 121-150 | 39% | | 10% | 73% | 20 [0] | 32% | **13%** | 6% | 80% | 92% | 1.7 |
| 151-180 | **52%** | | 16% | 71% | 0 | 33% | **9%** | 1% | 76% | 91% | 3.3 |
| 181-210 | **51%** | | 15% | 75% | 0 | 27% | **28%** | 11% | 51% | 95% | 1.7 |
| 211-240 | **52%** | | 10% | 74% | 0 | 25% | **23%** | 8% | 63% | 93% | 1.7 |

After week 120 (111-114): wages 28% of quest pay; gold over 2000 in 49% of weeks; idle (over 2000, goal not short of gold) 18%; idle over max(2000, 2 weeks of income) 6%; median gold on hand 1.4 weeks of income. The bench's own Pressure lines (111-114 x 240): gold-walled 160-176 of 240 weeks, median wall depth 0.3-0.7 weeks of income; output boosts 0-1% of the gold spent at home, Skill Star-ups 5-9%.

**Per seed, weeks 1-120 (normal):**

| seed | rungs at 120 (baseline) | first rung | starters at 120 | goal short of gold wk 13-120 | fighters walled | deaths / 100 wk | gap < 4 wk, wk 1-120 | hungry weeks (fixed by D-0530) |
|---|---|---|---|---|---|---|---|---|
| 111 | 38 (50, **76%**) | 3 | 1/3 | 76% | 17% | 4.2 (x240) | 98% | - |
| 112 | 44 (42, 105%) | **6** | 1/3 | 71% | 15% | 1.3 (x240) | 87% | wk 148, 20/20 |
| 113 | 34 (40, **85%**) | 3 | 2/3 | 67% | 17% | 1.3 (x240) | **77%** | wk 58, 12/12 |
| 114 | 42 (42, 100%) | 2 | 3/3 | 85% | 17% | 1.3 (x240) | 98% | wk 21, 12/12 |
| 115 | 39 (40, 98%) | 3 | 1/3 | 78% | 17% | 3.3 | 89% | - |
| 116 | 37 (40, 93%) | 3 | 3/3 | 74% | 17% | 1.7 | 88% | - |
| 117 | 40 (41, 98%) | 3 | 3/3 | 90% | 16% | 0 | 93% | wk 23 12/12, wk 105 20/20 |
| 118 | 38 (39, 97%) | 3 | 2/3 | 72% | 22% | 5.0 | 91% | - |

Lines: rungs within 10% of the baseline 6/8 (mean 94%; baseline itself 8/8 at 100%) · first rung weeks 2-4 7/8 · starters alive at week 120 16/24 (baseline 21/24) · deaths weeks 1-120 2.2 per 100 weeks (baseline 1.7; seed 111 four deaths in weeks 61-87, seed 118 six in weeks 30-111) · goal short of gold over 60% on 8/8 · every bench pass line `yes` (no-progress, drought, gap < 4 in 80% overall, fighters walled, gold wall depth, goal short of gold, Morale-walled 10-17%, piles at most 3 weeks, growth to the end).

**The opening.** First rung: weeks 3, 6, 3, 2, 3, 3, 3, 3 (seed 112 at week 6 in every profile; not traced). The first winter: Food stock at its start 6.0-15.1 on 8/8, 0 hungry or thirsty merc-weeks in weeks 1-12 in every profile, 0 leaves. Clothing (linen) is out 3-54 weeks a seed over the run.

**Profiles on 111-114 x 120:**

| profile | rungs at 120 | at gate wk 31-60 / 61-120 | idle >2000 wk 31-120 | goal short of gold > 60% | starters | deaths / 100 wk | hungry weeks |
|---|---|---|---|---|---|---|---|
| normal (spread) | 38 44 34 42 | 23% / 25-28% | 3-5% | 4/4 | 7/12 | 1.9 | 2 |
| quest | 47 37 37 41 | 26% / 36-38% | 4-12% | **3/4** (113: 54%) | 10/12 | 0.8 | 1 |
| requests | 45 41 37 41 | 18% / 23-26% | 0-4% | 4/4 | 11/12 | 1.3 | 2 |
| ignore (no pens, no forge) | 45 40 33 44 | 19% / 21-22% | **19-39%** | **2/4** (111 56%, 112 41%) | 8/12 | 2.1 | 0 |

- BT-009: the quest spec earns 817 quest gold a week against spread's 804 (weeks 1-120, 111-114), rungs 162 against 158: pass.
- BT-011: the ignoring player is ahead at week 120 on seeds 111 (45 against 38) and 114 (44 against 42), behind on 112 and 113: **fail on 2/4**; and it ends rich and idle (gold over 2000 with the goal not short of gold in 19% of weeks 31-90 and 39% of weeks 91-120).

**Hungry weeks, traced.** Five whole-roster single weeks in the normal run (76 merc-weeks after week 12; the baseline 23bdc7f1 had 50 on the same seeds, so the class predates D-0526). Seed 114 week 21: the Food basket's two items are vegetables (13.6 in stock) and meal (0.1 of 0.9); the meal is shared out to all 12 mercs at about 11% of its share, each eats (1 + 0.11) / 2 = 0.55 of its basket, under `fedShare` 0.6, so all 12 are Hungry. Seed 113 week 58: meat 0.1 of 0.6 with 83 Food in stock, "each gets 17% of their share", 0.58. The auto-player unticks a Food good for everyone only when it is empty (D-0510), and End week's label projects no hunger, so a human gets no warning; the next week the good is empty, the habit unticks it and the count resets. **Fix round (D-0530):** `fedShare` 0.5 on the same seeds: hungry merc-weeks after week 12 go to 0; every other number in every table is identical (one Hungry week changes nothing else on the auto-played path); the WP golden passes unchanged.

**Late Morale on these seeds.** The gate goes over 40% from week 151 (51-52%). The medians of seeds 111-114: Morale 50 / 68 / 69 / 84 at weeks 150 / 180 / 210 / 240 against the mean level 12.7 / 13.7 / 14.4 / 15.7 (Morale supports Lv 14 / 15 / 15 / 16); on the tuning seeds 1-3 (E-0183 r2b) Morale was 67 / 97 / 124 / 136 at the same weeks. Late Morale growth stalls here, so the mean merc sits one level under what Morale supports. Not traced to a cause (which Morale goods or buildings the path skips); not tuned (a forLevel cut at Lv 15-17 would bend the numbers to these four seeds' path).

**By hand, seed 113 (CLI, AI off).**
- Weeks 1-12. Week 1 gives a clear next goal ("Build the Library next", "next ◆30: a 3★ recruit Unknown (a prize!)") and the first rung lands in week 3. The Morale gate bites from week 1: Morale is -2 to -3 until the Mess Hall serves, and from week 3 every merc's XP bar is "full and held" (week 12: four mercs at Lv 3-5 short 0.3-0.8 Morale, 17-59 XP a week not kept). Gold runs 11-329 and is spent every week. The warnings are real and change: Food and Drink LOW, linen out from week 6, Medicine out in weeks 7-8 with two wounded, the winter forecast from week 5. No idle moment. Two pieces of noise: the lead fighter shows "No Job" in every Week plan while she quests, and the calendar reads one week ahead ("Week 1 … Spring, week 2 of 12").
- Weeks 100-119. There is always something to do: 2-5 level-ups a week, a big buy every 2-3 weeks (a Dormitory room for 1425 g, Captive Quarters Tier 4 for 1600 g, cells for 1050-1125 g, Farmer slots), and a hard choice of three quests at Threat Lv 11-12 (one wipe in week 112, two skipped weeks). Gold swings 13 → 2234 → 432 → 1505. The auto-player makes 38-136 picks a week. Of those, 152 over 20 weeks are per-merc unticks (Entertainment's games, milk) and about 11 a week are Job reassignments. For a human those are chores, not choices. The Week plan's warning list repeats the same 4-7 goods nothing makes (potion, iron tools, spirits, gruel, juice, bread) every week, plus "3 offers still open on the Contracts board" every week. These warnings turn into wallpaper.

## Verdict

**Mixed: the tuning partly fit seeds 1-8.** Per target, on held-out 111-118:
1. **Morale gate: fail.** 22% in weeks 31-60 (bound 25, the Lv 9 anchor as on the tuning seeds; baseline 16%), 31-39% in weeks 61-150 (pass), 51-52% in weeks 151-240 (bound 40; the tuning seeds had 34-41%): late Morale grows much more slowly on these seeds' paths. Fighters walled 10-16%: pass.
2. **Goods needs: pass after D-0530.** Need chains hold 71-77% of the hands in every band. Hungry merc-weeks after week 12 were 76 at fedShare 0.6, traced to a number. They are 0 at 0.5.
3. **Wages: pass.** 28% of quest pay after week 120 (25-33% by band).
4. **Gold: fail on the idle bar, pass on the goal.**
   - Idle over 2000 is 18% of weeks after 120 (bound 5). Measured as gold over 2 weeks of income it is 6% (11% in weeks 181-210). The late sink is still the designer's question: boosts take 0-1% of home gold spending.
   - The goal is short of gold in 67-90% of weeks 13-120 on 8/8 seeds (normal). It fails on one quest-profile seed and two ignore-profile seeds.
5. **Lines: mostly pass.**
   - Pass: first rung 7/8, deaths 2.2, starters 16/24, every bench pass line on the normal player, BT-009.
   - Fail: rungs within 10% of the baseline on 6/8 (mean 94%). BT-011 fails on 2/4 seeds.
   - The ignore profile is rich and idle in weeks 31-120.
   - Seed 113's gap under 4 weeks is 77% of weeks 1-120. That is under 80% for one seed; the aggregate line passes.

D-0530 is the one fix round: one number, traced, and it changes nothing but the Hungry flag. It does not move any other line. The late gate, the idle gold and BT-011 are not number fixes I can justify from this bench.

## Next

- The designer: what gold buys after week 120 (idle 18%, boosts 0-1% of spend); whether the late Morale gate at 51% (Morale binding late) is the wanted pressure or too tight; the per-merc untick chore for non-Food goods (Entertainment, milk) and the warnings that never clear.
- The balancer, if wanted: trace why Morale stalls after week 150 on seeds 111-114 (which buildings or goods the path stops buying); seed 112's week-6 first rung; the ignore player's lead and idle gold (BT-011).
