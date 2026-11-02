---
id: E-0043
title: v5 balance round 8: trustworthy fight odds, fighter curve, Morale swings, checks; D-0326 retreat; exit bench and playtests
date: 2026-11-02
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: "Does balance round 8 (fight odds that count HP carried between fights, a smoother fighter curve, steadier Morale, fairer checks, D-0326 built) bring two fresh 40-week playtests to 7/10 or better and the exit bench to every pass line?"
verdict: "Yes on the playtests, nearly on the bench: both 40-week playtests score 7/10 (seed 108 offline, seed 109 Sonnet, 285/290 calls ok), the shown odds now match the runs within 2-3 points, and the exit bench holds every line except gold as the wall on 2 of 12 seeds (late tier-4 gold costs)."  # one line, filled in when done: the answer
decisions: [D-0326]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0042's round-7 playtests both scored 6/10, under D-0323's 7 line. Their top problems: the fight estimate under-reads a fight's HP cost 1.3–2.3x, so runs shown at 83–96% wipe; the fighter curve has cliffs (squad 2 can't reach medium or hard, battle skills grow only by fighting); Morale and Prestige swing because fighters also hold need Jobs; checks fall back to skills nobody in the squad has (5%, 48–84 g). Round 8 fixes these at the root, builds D-0326 (a Retreat pressed mid-fight cuts the fight at that second) and Claude's gold-wall reading (Market-bought goods count as a goods wall), re-runs the exit bench, and plays two fresh 40-week playtests. A score under 7 or a new top problem sends it back again.

## Setup

One workflow, four Opus agents in turn (2026-11-02/03): tune 8a, tune 8b, playtest 8, playtest 9, each section below. Calibration: `npm run -s cli -- calib --seeds 6 --weeks N` (seeds 1–6, then 7–12). Fighter curve: `cli curve --seeds 6 --weeks 100 --every 2`. Exit bench: `cli bench`, 12 seeds × 240 weeks. Playtests: 40 weeks each by hand in the text UI. Seed 108 played offline, and seed 109 with `--ai sonnet` as the Claude stand-in (no OpenAI). Saves `v5/saves/play8.json`, `play9.json`; bulk in `raw/`.

## Result

- **Odds (8a):** the shown odds now play the real fight out (64 runs, HP carried, injuries, deaths). Board bins with 10+ quests are within 2–3 points of the runs, and injuries a run match (1.58 / 1.58). Before, the worst bin was off by 20 points, and injuries read 2.63 against 1.58.
- **Curve (8b):** the honest odds show no squad-2 drought. The real cliff was per quest: medium and hard read 4% or 96%. Fights now roll one luck factor for all the foes' hits (`formSpread` 0.3), and the foes' strength was lowered to 1.1 on medium and 1.0 on hard. Trainees drill battle skills. A short need good is shared out, and Send names what the squad leaves at home. Checks name only skills someone on the roster answers, and a fail costs half what a pass adds.
- **Exit bench (12 × 240):** every pass line holds except one. Gold is the wall in 73% (seed 1) and 63% (seed 7) of blocked weeks, waiting on late tier-4 gold costs; the other ten seeds are at 40–58%. Medium is won 95–97%, hard 93%.
- **Playtests:** **7/10 and 7/10** (round 7: 6 and 6). Sonnet made 290 calls: 285 ok, 5 partial, no errors. Shared top problems:
  1. The board flips between sure and hopeless, mostly on the foes' Weak/Resist.
  2. Squad order outweighs which mercs go, and nothing points to it.
  3. Injuries pile up faster than one Doctor heals them.
  4. Workers, rooms and planks are the real limit; gold and Prestige pile up from week ~20–32.
  5. Chores: the Trader must stand at the stall, Patients are re-placed by hand, and Strangers pile up.
- 10 bugs fixed with tests across the two playtests. 272 tests pass, and typecheck and vite build are clean.

## Verdict

Round 8 meets D-0323's line: both fresh playtests score 7/10, and the fight odds can be trusted. The bench misses one line narrowly (gold on 2 of 12 seeds). That is left for the designer's own play, by their plan (designer: "for balancing u can get it to a decent state after this then ill start playing"). D-0326 (mid-fight Retreat) is built.

## Next

Stage 8 art wiring, the exit check, and `v5-playable`; then the designer plays. Open for a later round: the board flip on Weak/Resist, a hint for squad order, healing speed and Patient slots, rooms past 12 and planks discovery, the gold pile late, and the Trader's stall chore.

## Round 8a: trustworthy fight odds and D-0326

**Measure.** New harness `npm run -s cli -- calib --seeds 6 --weeks 70 --every 3 --runs 30` (`v5/src/cli/calib.ts`, kept). It plays seeds offline with the auto-player. At every 3rd board it takes each quest with the squad a player would send: the auto-player's pick, plus the board's default squad when that differs. It then plays the **real run** (`startRun` + `advanceRun` on a copy of the state: HP carried, injuries with their attribute loss, D-0324's heal, deaths) 30 times from fresh seeds. Checks stay in but never end the run. It prints calibration bins of the board's quest odds against the run cleared, and of the run screen's next-fight odds (`nextFight` before each fight of the first 6 runs) against that fight won, plus the shown and real injuries by squad size and difficulty. Bulk output: `raw/calib-*.txt`.

**Before** (round 7 code, seeds 1–6, 711 quest-squads):

| shown | 0–10 | 10–20 | 20–30 | 30–40 | 40–50 | 50–60 | 60–70 | 70–80 | 80–90 | 90–100 |
|---|---|---|---|---|---|---|---|---|---|---|
| Board n | 217 | 32 | 22 | 19 | 22 | 20 | 30 | 35 | 45 | 269 |
| shown → real | 1 → 6 | 15 → 18 | 24 → **45** | 35 → 41 | 45 → 53 | 54 → 45 | 66 → **48** | 75 → 69 | 85 → **75** | 98 → 99 |
| Run screen n | 580 | 282 | 265 | 247 | 291 | 376 | 511 | 654 | 1,246 | 5,745 |
| shown → real | 3 → 0 | 15 → 15 | 24 → 29 | 35 → **19** | 45 → 42 | 55 → 49 | 64 → 70 | 75 → 82 | 85 → **96** | 97 → 100 |

The worst board bin was 20 points off and the worst run-screen bin 15. By squad: squad 2 under-read (medium 38% shown, 62% real; hard 10% / 31%), squad 3 over-read (medium 47% / 35%; hard 29% / 22%). Injuries were shown at 2.63 a run against 1.58 real, with squad 3 medium 2.82 / 2.58. These are means over the auto-player's squads; E-0042's hand-played extremes (boss fights at 36–85% that won 0 of 400) came from the same root. The analytic estimate's win curve was fitted at full HP with a foe-damage factor (squad 3: 0.59) that under-reads HP loss, so a squad low on carried HP read far too high.

**Fix (at the root: the odds now model carried HP by playing the run).** The shown odds (`estimateQuest`, `nextFight`) no longer use the analytic formula. They play the real fight sim (`runFight`) out over the quest's remaining fights: `P.fight.oddsRuns` = 64 runs, with HP carried, the downed back at 1 HP with an injury, the 4th injury killing (that merc leaves the line), D-0324's heal after each won fight, and a lost or stalled fight ending the run. The rng is local, seeded from the quest id and node and never `s.rng`; every squad gets the same seeds, so squads compare on the same luck. A run stops early at `oddsFirstRuns` = 24 (or half the runs) when every run so far won or every one lost. A share shows as (won + ½) ÷ (runs + 1), so a sure thing reads 98–99%, never a flat 100%. The result is memoized on everything it reads, so the GUI may call it every render.
- **What a run costs (E-0042: 84–96% runs wiped with 4–5 injuries).** The odds note now says "someone goes down in N% of runs (about X injuries a run)" once that is 5% or more, and "a merc dies in N% of runs" from 1%. The CLI board's odds line and the GUI's planned-squad note show it, and the GUI quest card gets an Injuries row. The run screen (both UIs) adds "the rest of the quest: …", the odds of clearing every fight left from the HP now. That is the hit-and-run read playtest 7 had to probe for.
- **Speed.** `runFight` takes `{ quiet: true }` (no hit, heal or token events). Away from Regenerating it jumps over ticks where no merc can fire and no foe attacks. The per-use closures are gone from its hot path. The results are identical: 2,484 real fights compared outcome, seconds, HP and their last events with 0 differences. A test also checks quiet against logged. The auto-player ranks squad combinations on the old analytic estimate (now `quickQuest`, shown nowhere), then judges its 2 best on the played-out odds at 24 runs (`HABITS.squadFinalists`, `finalistRuns`). Its "nobody expected down" for a risky squad is now downs < 0.5. Bench: 27.5 s per 100 weeks against 15 at HEAD (2 seeds × 60 weeks, same load).
- The analytic `estimateFight` and `P.fight.estimateCal`, `estimateCarry`, `estimateMid` and `estimateSteep` stay, but only for that ranking. balance.md and combat.md say so.

**After** (two runs: seeds 1–6, 776 quest-squads; seeds 7–12 with 10 node-runs a quest, 712):

| shown | 0–10 | 10–20 | 20–30 | 30–40 | 40–50 | 50–60 | 60–70 | 70–80 | 80–90 | 90–100 |
|---|---|---|---|---|---|---|---|---|---|---|
| Board n (1–6) | 273 | 10 | 3 | 5 | 5 | 4 | 7 | 6 | 5 | 458 |
| shown → real | 2 → 0 | 13 → 14 | 25 → 21 | 36 → 35 | 45 → 41 | 55 → 57 | 65 → 61 | 74 → 77 | 84 → 87 | 98 → 100 |
| Run screen n (7–12) | 2,241 | 154 | 70 | 66 | 51 | 45 | 78 | 58 | 56 | 15,597 |
| shown → real | 2 → 0 | 15 → 14 | 24 → 24 | 35 → 44 | 44 → 41 | 53 → 51 | 65 → 60 | 75 → 67 | 84 → 88 | 98 → 100 |

- **Board:** every bin with 10 or more quests is within 2 points on both runs. The small middle bins (3–7 quests) are within 2–9 points, one bin of 1 quest aside.
- **Run screen:** within 2 points at the ends and 0–9 in the middle bins. Seeds 1–6 had one outlier, 50–60 at +28 with n 37. It did not repeat on seeds 7–12 (−2 with n 45): the 6 node-runs of one quest share their HP states, so a middle bin holds few independent cases.
- **By squad and difficulty:** shown and real now agree within 2 points in every group. Squad 3 medium reads 48 / 48 and squad 3 hard 37 / 37 (seeds 1–6). Injuries a run read 1.58 against 1.58 real.
- **The real game is harder than round 7 showed, and now says so.** Most quests sit near 0% or near 100% (the sim's luck is narrow), but squad-3 medium wins about 50% and hard 37–43% across all board quests with the auto-player's best squad. 84–89% of those runs put someone down, about 2.2–2.8 injuries a run.

**D-0326 built.**
- **Engine.** `{ t: 'retreat', at }` plays the next fight with `retreatAt` = at. The fight is cut at that second ("Fight N cut at Xs: the squad retreats."), and damage, injuries and deaths before it stand. The cut fight is not cleared. If the fight ends before that second, it stands as fought (a won boss clears the quest) and the squad leaves after it. `at` is a free number on the listed `retreat` choice: `step` matches the plain choice, and the quest module refuses a negative or non-number second. A plain `retreat` still leaves before the next node.
- **CLI.** `npm run -s cli -- retreat <second>`. The run screen prints the hint under the next fight's odds.
- **GUI.** The run screen plays each node as `step(state, go)` resolves it and keeps it with `go` once played. A Retreat pressed while a fight plays sends `retreat` with the fight's current second instead (the last event's second plus the time since, at least 0.1 s past it). Since the engine is deterministic, it plays on from the first event not yet shown. Between nodes Retreat still sends `retreat`.
- **Tests.** `test/balance-r8.test.ts` (7 tests: odds draw no rng, repeat, and match 100 real runs; the injury note; the run screen's rest; quiet = logged; the cut matches `go`'s events before the second and leaves with the fight not cleared; a late second; bad seconds refused). `test/gui/retreat.mjs` (Playwright: Retreat mid-fight on seed 7 cut fight 1 at 11.4 s; save checked). `test/gui/week.mjs` still passes.

Typecheck clean; vitest 263 of 263 pass (`--pool=forks --maxWorkers=1`).

**For the next tuner.**
1. With true odds, the auto-player picks differently, so every round-7 bench number (quest picks, win rates, the pass lines) needs a re-run. On 2 seeds × 60 weeks it took 30 easy, 38 medium (95% won) and 52 hard (100% won): it now takes the hard quests it actually wins.
2. The fighter curve is what the honest odds expose. Squad-2 hard reads 30–36% and squad-3 medium about 50% over all board quests. Round 8b's curve work should target the real numbers the calib harness prints, not the analytic estimate.
3. The analytic estimate's numbers (`estimateCal` etc.) no longer show anywhere. Refit them only if the auto-player's ranking goes wrong; `cli calib` measures the shown odds.
4. The odds cost about 10–40 ms a quest (memoized). The bench is about 1.8× slower. A Regenerating fight cannot skip ticks, so it is the slow case.
5. Played-out odds ignore an injury's attribute loss inside the run (the real run counts it). The bins show no effect.

## Round 8b: the fighter curve, Morale steps, fair checks, the gold-wall reading; exit bench

**Measure first.** New harness `npm run -s cli -- curve --seeds 6 --weeks 100 --every 2` (`v5/src/cli/calib.ts`, kept): it plays the auto-player and, at every 2nd board, reads each quest's shown odds (8a's played-out odds) for the squad the auto-player would send, by week band, squad size and difficulty (mean, share ≥ 50%, share < 10%, injuries) plus the boards around each squad-size step. Bulk: `raw/curve-*.txt`. On round 8a's fights (`raw/curve-before.txt`, seeds 1–6, 100 weeks):

| squad · difficulty | n | mean | ≥ 50% | < 10% | injuries |
|---|---|---|---|---|---|
| 2 · medium | 58 | 54% | 55% | 41% | 1.2 |
| 2 · hard | 58 | 30% | 26% | 62% | 1.8 |
| 3 · medium | 236 | 48% | 47% | 44% | 2.6 |
| 3 · hard | 236 | 38% | 38% | 58% | 3.2 |

- **There is no squad-2 drought or squad-3 cliff left in the honest odds.** The means are flat from week 1 to 160, and the boards around each squad step look like any other. E-0042's drought (squad 2 medium/hard 0–6%) came from the analytic estimate, which under-read squad 2 (8a: shown 38%, real 62%).
- **The real cliff is per quest.** Nearly every medium and hard read 4% or 96%, nothing in between (the sim's luck is narrow: a fight near the squad's strength was decided before it started). Hard sat out of reach on about 60% of boards, medium on about 40%, at every squad size and week. No single cause: a diagnosis by Resist, Weak, Immune, mod and stall spread the out-of-reach share over all of them (31–55% each); it is the level.

**Fixes (each at the class, each with a test).**
1. **The foes' form (the fight's luck).** Each fight rolls one factor on every foe hit, log-uniform with spread `P.fight.formSpread` = 0.3 (about ×0.6 to ×1.7), drawn first in `runFight`; the shown odds play it like the rest. Then the part level by difficulty moved on the played-out odds: medium 1.18 → 1.1, hard 1.08 → 1.0 (`difficultyThreat`). Probes (4 seeds × 60 weeks, `raw/curve-form*.txt`, `raw/curve-thr*.txt`): form 0.25 / 0.4 alone left hard out of reach on 33–48%; with 1.1 / 1.0, squad 2 medium 69% and hard 52%, squad 3 medium 70% and hard 62%, out of reach 13–22% (medium) and 22–38% (hard). 1.04 / 0.92 read no easier (the board follows the squad up), so 1.1 / 1.0 stand. The fight tests run with the form off; one new test checks a fight's single factor and its spread.
2. **The Trainee drills battle skills** (D-0291's catch-up building): a merc Trainee also gains 20 skill XP a week × the training output in each battle skill (`P.roster.traineeSkillXp`), so a fighter who never quests can catch up (E-0042: a third fighter came to squad 3 at Lv 6 with Power 31).
3. **Morale in steps the player plans.** (a) A short need good is **shared out**: each unit draws the part the stock covers and the item counts for that part; every item keeps its basket share, so one short good never moves its share onto the need's other goods (E-0042: meat short pushed the Food basket onto 1.3 vegetables, both went to nobody, Morale 11.7 → 4.1). The shortage event says "each gets N% of their share"; End week's SHORT line reads the same rule. (b) **Send says what the squad leaves at home** (`awayCost`): each need whose only workers go ("Food unserved, nobody home at the Mess Hall: Morale about −3.4 each": last week's score plus the Food penalty) and the Prestige held lost next week, in the CLI label and as chips by the GUI's Confirm (the brink warning is now shown there too). Jobs stay standing (D-0320) and an unstaffed building still serves nothing (D-0300); the swing is now one the player chose.
4. **Checks are answerable, with a fair stake.** The check-skill deal never names a skill nobody on the roster answers: its rest is only roster-answered skills, and a squad that answers fewer than two takes the roster's answers before its own best odds. A fail cuts half what a pass adds (`P.quest.checkStake` = 0.5: −5% of the budget, was −10%). Test: on 30 seeds every check names a skill the roster answers at 50%+ whenever it answers two or more.
5. **The gold-wall reading** (designer: "its up to u"): in the bench's blocked weeks, goods bought at the stall now count as a goods wall, printed apart ("of it bought at the stall"); balance.md §2 says so. The bench now prints every §2 pass line (the in-step currency share per seed, the Morale-walled mean, piles, growth to the end). The stock pile now honours §2's "while the auto-player buys nothing with it that week" (no build or upgrade that week); the bench had left the clause out.
6. **E-0042's cheap ones.** *Tier-1 wood weeks 5–13 and idle gold before the Market:* the Market builds at tier 1 (2 WP + 25 g, was 3 WP + 120 g). *Captives stuck at Terror 0:* the cells screens (CLI and GUI) name each dread, its building and whether it serves (`dreadStatus`); in playtest 6's save the Captives' Yard was never built and nothing said Keep comes from it. *Prestige with nothing to buy:* not changed (the bench ends with Prestige held about equal to in use on every seed; the free pile was a hand-play case of hands and gold blocking builds).

**Calibration kept** (`raw/calib-8b.txt`, seeds 1–6, 70 weeks, 760 quest-squads, form on): board bins all within 3 points (n ≥ 10), with many more quests in the middle bins (10–90%: 164 against 8a's 45). Run screen within 0–5 points except 20–30 and 30–40 (+9, +10; n 113 and 177, the node runs of one quest share HP states, as 8a noted). By squad and difficulty within 1 point: squad 2 medium 66/67, hard 44/43; squad 3 medium 67/67, hard 51/51; injuries a run 1.13 / 1.13.

**Exit bench** (12 seeds × 240 weeks, `raw/bench-8b-s1-6.txt`, `raw/bench-8b-s7-12.txt`; round 8a's code, seeds 1–6, in `raw/bench-8a-s1-6.txt`):

| pass line (balance.md §2) | round 8a (seeds 1–6) | round 8b (12 seeds) |
|---|---|---|
| no 3 no-progress weeks in a row | yes (0) | yes (longest 1) |
| under 1 in 10 without progress | yes (0%) | yes (1 of 2,880) |
| no big drought over 8 | yes (2) | yes (3) |
| gap < 4 wk in 80% of wk 1–120 | yes (84–93%) | yes (78–94% by seed) |
| fighters Morale-walled under half | yes (21–27%) | yes (16–30%) |
| Morale-walled 10–40% | yes (17%) | yes (15%) |
| no currency the wall over 60% | old reading: no (gold 46–85%); new: yes (42–57%) | **no on 2 of 12** (seed 1 gold 73%, seed 7 63%; others 40–58%) |
| no pile over 10 weeks | **no** (stock 16, 16, 19; gold 12) | yes (longest 8) |
| growth to week 240 | yes | yes |

- **Quests:** easy 774 taken (99–100% won), medium 658 (95–97%), hard 1,434 (93%; 34 wipes, 52 failed checks; 8a: 98%, 1 wipe). The auto-player takes hard about half the weeks and now loses some. No-quest weeks 14 of 2,880. Checks 4,918 at 50–52% mean odds (8a 48%), 12–14% under 20%.
- **The two gold seeds** wait on late tier-4 steps (seed 1: the Salon's Tier 4, 27 weeks). Left for the next round: a late-game gold or tier-4 cost nudge would need another 45-minute bench pair.
- **Speed:** 75–87 s per 100 weeks.

Typecheck clean; vitest 267 of 267 pass (`--pool=forks --maxWorkers=1`); `vite build` passes; `test/gui/week.mjs` and `test/gui/retreat.mjs` pass (Retreat cut fight 1 at 11.9 s).

**For the playtesters.**
1. **Fights have luck now.** Medium and hard should read 20–90% often instead of 4% or 96%. Is a 40–60% hard a choice you want to take, and does the injury line make the cost clear?
2. **Hard is easier on paper** (1.08 → 1.0): the auto-player wins 93% of the hards it takes. Is hard still hard by hand?
3. **Send's warning:** fighters who hold need Jobs now show their Morale cost before you confirm. Does Morale still whiplash, or does it move in steps you chose?
4. **Shortage:** a short good now thins its need instead of killing it. Watch Food weeks.
5. **Checks:** do off-squad checks now name a merc you could bring? Is −5% on a fail a stake you accept?
6. **Training Ground:** does a new fighter catch up in a few weeks of Trainee?
7. **Market at tier 1:** does gold become wood early, with the Trader chore?
8. **Captives:** with the cells screen naming the Captives' Yard, does Terror get built?

## Playtest round 8

**Setup.** Opus by hand through the agent text UI, round 8b code (uncommitted, on HEAD 1ebb8b20), AI off: `npm run -s cli -- new --seed 108 --save saves/play8.json`, then `show` / `do <id…>` / `target` / `retreat <s>` on that save. 40 weeks, no auto-player. Played to win: quests picked by Weak/Resist, mods, check skills and the per-fight odds; squads and their order swapped to compare odds; node-by-node runs with retreats before risky bosses; Market buys; captives kept as hands; research, relics, two forges. One mid-fight retreat (`retreat 10`) on a copy of the save, deleted afterwards.

**Where it ended (week 40).** 15 mercs (fighters Lv 11, 11, 11, 9), 4 captives (Lv 4–6, Terror 3 from week 31), 24 buildings, 24 research, Prestige 310 held (253 in use, 57 free), 3,441 gold, Morale 16.4 (cap Lv 11), no deaths. Quests: 10 easy (all won), 8 medium (all won), 22 hard (17 won, 3 retreats, 2 wipes). No week without progress.

**Notes, by stretch.**
- **Weeks 1–8 (squad 1–2): hard is free.** Every hard read 93–98%, with a lone Lv 1 merc in weeks 1–4, and all were won. The one exception was week 5: a hard read 35% and was won clean. The run screen's "rest of the quest" moved 35 → 76 → 95% after two good fights, which made pushing on a real choice. A ★★★ captive sold for 151 g in week 3 (the hard paid 34 g) and funded the Market and the rooms.
- **Weeks 7–10: Prestige wall, then flood.** Prestige sat at 1–3 free while gold piled (414–653 g). A Scribe (Lore 2) added +27 and one Gardener at skill 1 added +33, so it went from 1 free to 46 free in a week.
- **Weeks 9–24 (squad 2, then 3 from week 19).** The board follows the best fighter (Lv 7–8). Medium and hard read 2–15% for anyone but Pell and Dara, and both of them were in and out of the Infirmary: Pell was a Patient for about 12 of the 40 weeks. That left two plays: easy at 98%, or hard's first one to three fights at 99% and then a retreat. Squad 3 came in week 19, once Mira reached Lv 6 through the Training Ground.
- **The odds held up.** About 30 full quests were played at 93–98% shown, and all won. Two fights at 86–87% wiped: week 10's boss (Dara down at 8 s) and week 23's fight 4 ("costs about 91 HP", Mira down at 5 s, 4 injuries). The injury and death lines warned correctly every time a merc sat at 3/3.
- **Squad order is the biggest lever, and nothing points at it.** The same three mercs read 70% with 2.9 injuries in the default order and 98% with 0.3 with Wren in front (week 38). Other weeks: 42 / 56 / 67% (week 35), 65 / 81 / 42% (week 39), 88% with 4.7 injuries against 88% with 0.6 (week 40). The board's odds line and `fill` use the default order, so a player has to try orders by hand.
- **Week 33: a board-level cliff.** Mira reached Lv 10, the board went from Lv 8 to Lv 10 ★, and medium and hard dropped from 98% to 2% overnight. They came back to 50–98% within three weeks, depending on matchups.
- **Morale.** It climbed steadily (3 → 8.9 → 11 → 16.4) and capped the fighters at Lv 10 from week 13 to 33. Tavern T2 Milk plus Bathhouse T2 Very hot bath gave +4.4 in a single week (11.4 → 15.8). The shared-out shortage worked as promised: missing meat cost its part, not the whole Food need.
- **Gold piles from week 20:** 1,144 → 3,441 (over 20 weeks of wages). The spend was 100–200 g a week of Market needs. What actually held things back:
  - workers: rooms went from 80 g to 360–450 g plus 12–15 WP of planks/stone at Dorm T3;
  - planks and stone: only 5 a week from the stall, or quest drops; I built the Mine only in week 39 and nothing pointed me there;
  - Morale.
  Prestige sat at 51–69 free for the last 10 weeks.
- **Chores.**
  - The Trader has to be at work when you click Buy. I swapped a worker in and out about 8 times.
  - A Trader planned onto the squad shuts the stall. A partial plan has no way to the base, so buying meant `skip`, buy, then re-plan.
  - The Met list grew to 35+ waiting Strangers.
  - Wood and water ran short most weeks the Laborers went questing.
  - The Kitchen's gruel recipe ate the Food vegetables (week 37: vegetables 0). End week's SHORT line did say "after recipes take 1.4".
- **Checks.** Smithing and Mining (Pell's skills) were on nearly every quest from week 1 to 18; Lore, Doctor and Cooking came later. A squad without the skill eats a 5% check at −5% of the budget. That's a fair stake, but the checks feel samey.
- **Forging** a matching battle skill is a real lever: Patched Guard Uniform (+1.2 Lightning) took Dara's Power from 77 to 87. Most materials roll non-battle skills (Nature, Lore, Intimidation), so they mostly get sold (190 g for a ★★★).
- **D-0326 works:** `retreat 10` cut fight 1 at 10.0 s, with nothing banked.

**Best moments.**
- Week 5: a 35% hard, pushed node by node as the rest-of-quest odds rose, won clean for 260 g.
- Week 10: the Garden and Scribe turned the Prestige wall into 46 free in one week.
- Week 31: one forge, +10 Power.
- Week 33: Milk and Very hot bath lifted every merc's cap to Lv 11.
- Week 38: finding the order that turns 70% with 2.9 injuries into 98% with 0.3.

**Worst moments.**
- Week 23: a fight shown at 86%, "costs about 91 HP", wiped the squad with 4 injuries. The HP line is a mean and hides the tail.
- Week 10: wiped at an 87% boss, which put Pell at 3/3.
- Weeks 11–14 and 33–35: easy-only weeks, with medium and hard at 2–15%.
- Week 24: the Trader on the squad blocked buying, so skip and re-plan.
- Weeks 1–4: hard at 98% with one Lv 1 merc.

**Top 5 problems (ranked).**
1. **The board still flips between sure and hopeless.** It tracks the best fighter, so medium and hard read 93–98% or 2–15%, and one level-up flips them (week 33). Weeks 1–8 are free (hard at 98% solo). From week 9 to 24 the efficient play was easy, or hard's first fights followed by a retreat. Form luck widened the last fight, not the quest. Hard is rarely the good-hard D-0321 asks for.
2. **Squad order decides more than squad choice, and the UI doesn't help.** The default and `fill` order is often far worse (70% / 2.9 injuries against 98% / 0.3). The board's odds lines read that order, so a player brute-forces orders by hand.
3. **Gold and Prestige pile from week 20.** By week 40: 3,441 g and 57–69 Prestige free. The real walls are workers (T3 rooms), planks/stone (5 a week at the stall) and Morale. Nothing on the board or the goal list points at the Mine or Workshop as the planks/stone source.
4. **Chores.**
   - The Trader at the click, plus a partial plan locks the base.
   - Need goods run short whenever the Laborers quest.
   - A recipe silently eats a need good.
   - 35+ Met Strangers pile up.
5. **One star carries the squad.** The board follows Pell; injuries benched him about 12 weeks and the board stayed at his level. A third fighter took until week 19 (training only). Checks repeat the star's skills (Smithing and Mining for 18 weeks).

Numbers left alone, as reported:
- The board level over the best fighter.
- The difficulty threat (1.1 / 1.0).
- `P.fight.formSpread`.
- Room and T3 costs.
- The stall's 5 a lot.
- Heal WP (2 + level per injury).
- Prestige from a single Gardener (+33 at skill 1).

**Bugs fixed (test in `test/playtest.test.ts`, "E-0043 playtest round 8 fixes"; typecheck clean, 268 of 268 tests pass).**
1. The Needs screen (CLI warning line) and the GUI Needs note still said a short good "is served to nobody", which was round 7's rule. Round 8b shares it out. The rule's words are now one engine string, `SHORTAGE_RULE` (`src/engine/base/week.ts`, next to `shareOut`), and both UIs show it (`src/cli/screens/base.ts`, `src/web/screens/Needs.tsx`).

Seen and not fixed:
- The comment on `policy.ts`'s need-access habit still describes the old rule, and the auto-player may untick short goods it no longer needs to.
- The merc card doesn't show an injury's heal progress (the report does).
- Send doesn't say that a Patient's healing pauses while away.
- A partial plan has no way to the base but `skip`.
- The Met list piles up.

**Verdict.** The odds are now trustworthy: 30 full quests at 93–98% all won, two 86–87% tails wiped, and the injury and death lines were right. That removes round 7's worst complaint. Squad order and node-by-node retreats make real choices. But the board still flips between sure and hopeless, so hard is free early and hit-and-run in the mid game, and gold and Prestige pile from week 20.

**Score: 7/10** for "good for the designer to play" (round 7: 6).

## Playtest round 9

**Setup.** Opus by hand through the agent text UI, round 8b code plus round 8's playtest fix (uncommitted, on HEAD fcd7dbaf), game AI on with the Sonnet stand-in (`--ai sonnet`, one `claude -p` a request): `npm run -s cli -- new --seed 109 --save saves/play9.json --ai sonnet`, then `show` / `do <id…>` on that save. 40 weeks, no auto-player. Played to win: quests by Weak/Resist, mods and the per-fight odds; squads and their order compared by hand most weeks; node-by-node runs with retreats; Market buys, captives kept as hands, research, Garden/Tavern/Mess Hall/Infirmary tiers, relics placed, three forges.

**Where it ended (week 40).** 14 mercs (fighters Lv 11, 10, 10, 9, plus three new ones Lv 4–6) and 6 captives (Terror 3, Lv 2–7), 21 buildings, 21 research, 41 upgrades, Prestige 259 held (234 in use, 25 free), 1,266 gold, Morale 20.4 (cap Lv 11), no deaths. Quests: 11 easy (all won), 12 medium (7 won, 4 retreats, 1 wipe), 17 hard (11 won, 6 retreats). No week without progress.

**AI (Sonnet stand-in).** 290 calls (30 recruit, 24 abilities, 120 quest, 40 run, 40 report, 20 material, 12 relic, 4 forge): 285 ok, 5 partial (one report line of three dropped by the audit), 0 errors or fallbacks. Quest cards and run beats are strong and on theme ("Captain Drownlight wades up from the flooded altar"; a ledger quest whose report lines all talk about the ledger). Forge names fit the wearer ("Tarred Deckhand Plate" for the ex-sailor). Slips:
- Backstories of recruits with no battle skill say they "sell his bow", "took a sword", "collects in arrows" (5+ times), and a "scarred archer" ticket revealed a non-fighter.
- The AI re-picks a Stranger's name and skills after the reveal line printed the fallback (Dara Blackwell, Dark Magic ★★★★ → Vigra, Leadership and Two-handed), so the reveal line and the card disagree; relics the same (Ice → Physical).
- Report bubbles for level-up-ready speakers repeat one template ("teach me something that hurts / bites harder", 5+ times), and non-fighters speak of sword arms and dented armor (the barkeep, twice). One factual slip: "I gave the orders to fall back" after a win.

**Notes, by stretch.**
- **Weeks 1–3 (squad 1): hard is free.** Every hard read 98% for one Lv 1 merc; foes hit 0.5 every 3 s against 99 HP. A ★★★★ captive sold for 386 g in week 2 (the quest paid 0–18 g), which paid for the opening.
- **Week 1 trap:** building the Mess Hall with nobody to serve it cost Morale −2 that week (the End label did warn "NOT SERVED").
- **Weeks 4–12 (squad 2).** The board jumped to Lv 3–7 and read 98% or 2–18% from week to week, depending mostly on Weak/Resist: hard was often the sure one (weak Physical) and medium the hopeless one. Weeks 5, 11: first fights, then a retreat.
- **Prestige floods from single workers.** One Gardener at skill 1: +34; one Scribe at Lore 1: +25 (week 10: 79 → 111). Garden T2 + Effectiveness + Running Water: +37 in a week (week 28). Free Prestige stayed 6–41 all game because I kept buying with it.
- **Morale in steps I chose**: Tavern T2 + Woodenware +4 (week 20), Mess Hall T2 + Woodenware + Fruit +4.5 (week 29), Bathhouse +1.4. Dips came from shortages and from fighters who hold need Jobs going out (Send's warning named each one).
- **Weeks 16–31 (squad 3): hit and run.** Medium and hard sat at 2–25% for any squad but the best three in the best order, and the best play was easy at 98% or a quest's first two or three fights at 99% and a retreat (10 retreats in all). Once the board level dropped (weeks 33–34) everything read 95–98% again.
- **The odds held.** About 28 full quests shown at 93–98% were won; one shown at 96% (week 37, played with `goall`) wiped at the boss with 4 injuries. A hard at 53% (week 7) was pushed node by node as the rest-of-quest odds rose to 93% and then 98%, and won. Injuries came at or above the shown mean in 6 of the ~10 runs that showed at least one (week 34: "about 1.1", 2 real; week 32: 2.2, 3 real).
- **Squad order still decides more than squad choice.** Week 20, the same three mercs: 92% (3.2 injuries) / 75% (1.8) / 8%. Week 32: 68% / 81% / 96%. The default squad put a merc at 3/3 injuries in front twice ("a merc dies in 89%", "100%").
- **Injuries pile on the front fighters.** One Doctor heals one injury in 2–3 weeks (9–13 WP each), two Patient slots, and a merc who quests or heals leaves the Patient Job and must be put back by hand. After week 37's wipe the four fighters sat at 2/3–3/3 for the last four weeks.
- **Hands and rooms are the real wall.** Rooms stop at 12 until Dorm T3 (15 planks/stone + 500 g, week 33), then 360–420 g + 12–14 planks/stone each. Planks need Workshop T2 + its yield (found by reading trees); one Carpenter makes 1.3 a week; Mine T1 makes only coal. The 4th fighter came in week 17 by dismissing a laborer. Gold sat at 1,000–1,350 from week 32 with nothing big left to buy.
- **Chores.** The stall's wares stay hidden without a Trader at work, so I swapped the Trader in and out 4 times, then left him there for good (his Mine idled). Linen, herbs, wood and water ran out every few weeks; I bought at the stall about 15 times. Buying the Tavern's Woodenware toggle made woodenware a short need good the same week. The Met list kept 6+ Strangers.
- **Forging works and shows:** +5 Power twice (Joren 64 → 69, Elwin 56 → 61), with fitting names; most materials roll work skills and get sold (one ★★★½ for 367 g).

**Best moments.**
- Week 7: a 53% hard pushed node by node as the rest-of-quest odds climbed, won for 216 g.
- Weeks 20 and 29: Tavern T2 and Mess Hall T2 each lifted every merc's Morale about 4 in one week.
- Week 24: the first forge, +5 Power, named "Tarred Deckhand Plate" for the old sailor.
- Week 32: the right order (Fiora front) turned a 68% hard into 96%; won for 874 g.

**Worst moments.**
- Week 37: a medium shown at 96% wiped at the boss, and the four fighters spent the last weeks at 2/3–3/3.
- Weeks 1–3: hard at 98% with a lone Lv 1 merc.
- Weeks 16–31: easy or first-fights-and-retreat, most weeks.
- Week 17: the 4th fighter only by dismissing a laborer (rooms capped at 12).

**Top 5 problems (ranked).**
1. **The board still flips between sure and hopeless, and Weak/Resist decides it.** Medium and hard read 95–98% or 2–25%, hard is often the sure one, and weeks 1–3 are free (hard at 98% solo). In the mid game the efficient play is easy, or a quest's first fights and a retreat (10 retreats).
2. **Squad order decides more than squad choice, and nothing points at it** (92 / 75 / 8%, 68 / 81 / 96%). The default squad can put a merc at 3/3 injuries in front.
3. **Injuries pile on the two or three front fighters faster than the Infirmary heals them.** One Doctor, two Patient slots, Patients dropped from the Job by questing or healing; one 96% wipe benched the whole core for the last four weeks.
4. **Hands and rooms are the wall, not gold or Prestige.** Rooms cap at 12 until Dorm T3; planks and stone hide behind T2 yields; gold sits at 1,000+ from week 32, and Prestige jobs pay about 30 a WP (one Gardener at skill 1: +34).
5. **Chores.** The Trader must stand at the stall to show its wares; need goods (linen, herbs, wood, water) run out every few weeks with nobody to make them; Patients re-assigned by hand; a new toggle makes its good short at once; the Met list piles up.

Numbers left alone, as reported:
- Early foe damage (hard Lv 2: hits 0.5 every 3 s).
- The board level and the difficulty threat.
- Prestige per WP of the Prestige Jobs, and the Garden tier steps.
- Room costs past 12, Dorm T3.
- Heal WP and the Patient slots.
- The stall's lot size.

**Bugs fixed (tests in `test/playtest.test.ts`, "E-0043 playtest round 9 fixes"; `test/balance-r8b.test.ts` reads the new `text` field; typecheck clean, 272 of 272 tests pass, `vite build` passes).**
1. **Report:** a Trainee's line read "trains the Trainees" (the Trainer's words) in the CLI; it now says "training", as the GUI does (`src/cli/screen.ts`).
2. **Send:** a need left unserved two weeks running read "Morale about −0 each", as if leaving it cost nothing. It now reads "Food unserved again, nobody home at the Mess Hall: Morale stays without it". The note is one engine string (`awayCost(...).needs[].text`); the GUI had built its own copy (`src/engine/base/actions.ts`, `src/engine/quest/index.ts`, `src/web/screens/Board.tsx`).
3. **Housing:** "No free cell: buy a cell (cells)" showed when every cell of the tier stood and none could be bought. A new engine read, `housingFull(s, 'room' | 'cell')`, names the next step ("buy a cell at the Captive Quarters", "the next cell opens at Captive Quarters Tier 2", "build the Captive Quarters"), and both UIs show it (`src/cli/screens/roster.ts`, `src/web/screens/Unknowns.tsx`).
4. **Run screen:** before a check the CLI and GUI showed only the check, so the boss behind it read only after the check was taken. A new engine read, `restOfRun(s)` (which `nextFight` now uses), gives the rest-of-quest odds from the HP now; both run screens show it before a check (`src/engine/fight/index.ts`, `src/cli/screens/fight.ts`, `src/web/screens/Run.tsx`).

Seen and not fixed:
- The top bar reads "Level cap 1" for the week a recruit is hired (the lowest cap in the roster while the new hire has Morale 0).
- `rvall` is listed only with two or more Unknowns.
- Roster numbers, and with them the `as<n>` / `x<n>` ids, shift after a dismissal.
- After a level-up the board says "next squad size 3" while that week's quests stay at the old size.
- The reward line shows two gold numbers ("193 gold paid (187 banked)").

**Verdict.** The odds stay trustworthy (about 28 quests at 93–98% won, one 96% wipe), Morale moves in steps the player buys, and forging and node-by-node retreats are real choices. But the board still flips between sure and hopeless on Weak/Resist, squad order outweighs squad choice, injuries pile on the front fighters, and the real walls are hands, rooms and planks, while gold and Prestige come easily.

**Score: 7/10** for "good for the designer to play" (round 8: 7, round 7: 6).
