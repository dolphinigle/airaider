---
id: E-0230
title: Upgrades give a small Effectiveness, toggles at +25%, and the production re-balance
date: 2026-11-15
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With a tier step at a small +5% Effectiveness and each running toggle +25% (D-0639, D-0643), is every toggle worth the good it eats once its building is staffed, does the auto-player use them, which production numbers bring E-0220's lines back, and where does the Infirmary's Prestige cost land?
verdict: Every output toggle pays twice the good it eats at home value; with the auto-player buying, feeding and switching them and the Morale research ramp flattened (the Infirmary ◆6 to 8), every E-0220 line holds with no production number moved (tierStepMod 0.15 -> 0.05, toggleMod 0.08 -> 0.25)
decisions: [D-0639, D-0643, D-0645, D-0650]
commit: code/toggle-eff
---

## Question

D-0639 (designer): a tier upgrade gives no Effectiveness (was `P.base.tierStepMod` +15% a step on every building but housing); the toggles that eat a good each week carry it instead, larger (`P.base.toggleMod` 0.08 → about 0.25). Three questions: (a) for each toggle on each building, what does its good cost a week against what +25% of that building's output is worth at early, mid and late staffing, and is any still not worth running? (b) does the auto-player use toggles as a sensible player would? (c) which production numbers bring E-0220's lines back within their targets?

Targets (E-0220's): quests won easy 97-100%, medium 90-96%, hard 85-93%; hard's shown odds 50-62% (bench weeks 41-80); a normal fight 10-18 s, a boss fight 16-26 s; deaths (E-0220: a rule miss, near 0); the first rung by week 2-3, rungs about 25-30 by week 60 and 37-40 by 120; no gold pile; every bench pass line; goods shortages not worse.

## Setup

Worktree `code/toggle-eff` (from main `8b42c29e`, main merged in twice: no engine change in between but text and dialogue); the baseline plays a detached copy of main (`8b42c29e`) in its own worktree. Folder first opened as E-0222 and renamed (the coordinator's id range). AI off, every run under the machine's heavy lock. Scripts in this folder, run from `v5/`:

- `round.sh`, `games.ts`, `summarise.mjs`: E-0220's, unchanged but for the folder (one round: `games.ts` seeds 1-12 x 60 and 1-6 x 120, `bench --quick`, `bench --seeds 6 --weeks 120 --jobs 3` with the summary).
- `toggles.ts`: real auto-played games; at weeks 15, 40, 90 each staffed building with an output toggle: its work, the good each toggle eats a week at +25% (as `week.ts` draws it) in units, home gold and Market gold, against the gain (WP and gold at the peg, or Prestige held on a Prestige building), and whether the auto-player owns and runs it.
- `costs.ts`: real games; the week each Morale building and the Contracts Office is researched, the Prestige the research holds, what the base had then; the first injury.
- `rungs.mjs`: rungs at weeks 60 and 120, the first rung and gold at 60 from a bench dump. `morale.ts`: each need's score, its building's tier, output and items at week 100 (seeds 1-2), for the late-Morale question.
- Raw output in `raw/` (gitignored).

## Result

### (a) What a toggle costs against what it adds

The toggle's draw is set in `week.ts`: goods worth `toggleInputShare` (0.5) of the extra work it adds, the extra work being `toggleMod` x the workers' work x the building's efficiency. So at home value every output toggle pays exactly 2:1 whatever its good (the units differ by the good's value; the gold does not), and 1:1 at the Market's price (x2): a toggle is worth running on any staffed building whose good the base makes or holds, and never worth buying the good for. What changes with the value is the size: at +8% a Work Yard of 7 WP gained 0.6 WP (6 gold) a week for a node of 60 gold and ◆2, about 24 weeks to pay back on its net; at +25% it gains 1.6 WP (16 gold), net 8 gold a week, about 8 weeks.

Per building (toggles.ts, seeds 1-3, the auto-player's staffing at weeks 15 / 40 / 90; work = the workers' WP a week; cost = the good a week at +25%, home gold (Market gold); gain = +25% of the building's output, gold at the peg or Prestige held; owned and ran = toggle-seeds at week 90 with the new policy; on main the auto-player owned none):

| building | wk 15 | wk 40 | wk 90 | owned, ran at 90 |
|---|---|---|---|---|
| Work Yard | 1.8 WP / 2.2 g (4.4) / 4.4 g | 7.2 WP / 9 g (18) / 15.6 g | 12.5 WP / 15.6 g (31.2) / 31.1 g | 0/9, 0 (stays T1: boots, iron tools not made) |
| Farm | 1.5 WP / 1.9 (3.8) / 3.8 g | 2.3 WP / 2.9 (5.8) / 4.6 g | 1.5 WP / 1.8 (3.7) / 3.7 g | 0/3 (T1) |
| Hunter's Lodge | - | 1.8 WP / 2.2 (4.5) / 4.1 g | 3.6 WP / 4.5 (8.9) / 7.9 g | 0/9 (T1) |
| Workshop | - | 1.6 WP / 2 (4) / 4 g | 4.9 WP / 6.1 (12.1) / 12.1 g | 0/9 (parchment, tools not made) |
| Mine | - | 1.4 WP / 1.8 (3.5) / 3.5 g | 3.4 WP / 4.2 (8.4) / 8.4 g | 0/6 |
| Smithy | - | - | 1.7 WP / 2.1 (4.2) / 2.4 g | 0/3 |
| Tailor | - | - | 2.5 WP / 3.1 (6.2) / 2.3 g | 0/6 |
| Kitchen | - | - | 2 WP / 2.5 (5.1) / 0 g | 0/6 |
| Inn | 1 WP / 1.3 (2.5) / 2.5 g | - | 2.2 WP / 2.8 (5.5) / 5.5 g | 0/3 |
| Market | - | 1.1 WP / 1.4 (2.8) / 2.8 g | - | - |
| Library | 1.4 WP / 1.8 (3.6) / 5 ◆ | 2.7 WP / 3.4 (6.9) / 9.2 ◆ | 3 WP / 3.8 (7.5) / 10.1 ◆ | 1/9, 1 |
| Garden | 1.2 WP / 1.5 (3) / 8.3 ◆ | 2.3 WP / 2.9 (5.9) / 16.1 ◆ | 2.9 WP / 3.6 (7.3) / 20.4 ◆ | 3/9, 3 |
| Guild Hall | 1.1 WP / 1.3 (2.6) / 7.5 ◆ | 2.3 WP / 2.8 (5.6) / 15.5 ◆ | 3.7 WP / 4.6 (9.3) / 25.6 ◆ | 2/9, 2 |
| Museum | - | 2 WP / 2.5 (5) / 13.7 ◆ | 3.7 WP / 4.6 (9.2) / 24.7 ◆ | 2/6, 2 |
| Armory | - | 1.5 WP / 1.9 (3.9) / 10.7 ◆ | 2.8 WP / 3.5 (6.9) / 18.7 ◆ | 1/9, 1 |
| Salon | - | 1.9 WP / 2.3 (4.7) / 6.4 ◆ | 3.2 WP / 4 (8) / 11 ◆ | 2/9, 2 |
| Zoo | - | 2.2 WP / 2.8 (5.6) / 15.1 ◆ | 3.1 WP / 3.9 (7.7) / 21.2 ◆ | 2/9, 2 |
| Colosseum | - | 1.1 WP / 1.4 (2.8) / 2.7 ◆ | 2.2 WP / 2.8 (5.6) / 5.2 ◆ | 0/9 |

Reads: on a Prestige building a toggle is plainly worth it (a few gold of water, linen or vegetables a week for 8 to 25 ◆ held; the Colosseum's 2.7-5.2 ◆ is low because its gain is divided by its many Gladiator slots). On a goods building it pays 2:1 once the good is made at home; the auto-player keeps most goods buildings at tier 1 (their T2 toggle eats a good the base does not make: boots, parchment, oil, iron tools), which a player would too. **Not worth running at any value: a toggle on a building whose tiles are short of inputs** (the Kitchen 2 WP of work but 0 used, the Tailor 2.5 against 0.9, the Smithy 1.7 against 1.0): the draw follows the workers' work, the gain the work the tiles took, so the good is eaten for less than it gives. A rule (draw on the tiles' work), left for the designer. toggleMod stays at the designer's +25%: the ratio does not move with it, and +25% makes the size worth a node.

### (b) The auto-player and toggles

On main the auto-player bought no output toggle in 90 weeks on three seeds (score 22, under most buys, and a good out of stock was never made for one). Now (`policy.ts`, D-0650): it buys an output toggle on a staffed building once the good is in stock or made at home (`HABITS.toggleWant` 45), counts the switched-on toggles' draw as use (`toggleDraws` in `useOf` and `usedGoods`), so the makers keep making the good, and switches a toggle off while its good does not cover 2 weeks of the base's other use plus the toggle's own draw, on again after (round r2 without that: on seed 4 the Garden's and Farm's water toggles ate the Drink ration's water, 17 weeks out, 3 mercs left; with it: 0 left).

### (c) Rounds

`tierStepMod` / `toggleMod` as listed; r0-r1 had the old Morale ramp and no switch-off; from r2 on the ramp is 5 + 1 and (from r3) the switch-off is in. Won = 6 x 120 (all weeks); 12 x 60 in brackets; odds = hard shown odds, bench weeks 41-80; rungs = 6 x 120 means at 60 / 120.

| round | change | won e / m / h | hard odds | rungs 60 / 120 (first) | gold 120 | Morale wk 120 (median) | left |
|---|---|---|---|---|---|---|---|
| base (main) | 0.15 / 0.08 | 99 / 94 / 90% (99 / 92 / 91) | 56.6% | 28.2 / 39.3 (wk 2-3) | 1,501 | 48.7 | 0 |
| r0 | 0 / 0.25, policy buys and feeds | 96 / 93 / 86% (98 / 93 / 89) | 50.1% | 26.5 / 36.7 | 1,813 | 35.4 | 0 |
| r1 | r0 + `servicePerWp` 0.5, `buildingPerW` 30 | 97 / 91 / 90% (97 / 89 / 88) | 52.7% | 25.5 / 39.2 (**wk 1**) | 2,548 | 41.2 | 0 |
| r2 | 0.05 / 0.25 (D-0643), Morale ramp 5 + 1 | 100 / 95 / 86% (99 / 94 / 86) | 52.0% | 26.8 / 38.5 | 2,314 | 35.9 | **3** |
| r3 | r2 + switch-off + `servicePerWp` 0.45 | 100 / 93 / 87% (100 / 94 / 88) | 49.1% | 25.3 / 36.5 | 2,323 | 36.6 | 0 |
| r4 | r2 + switch-off + `wpPerLevel` 0.38 | 99 / 95 / 87% (99 / 93 / 89) | 45.9% | 26.0 / 38.0 | 1,465 | 41.0 | 0 |
| **r5 (final)** | r2 + switch-off, no production number | 99 / 95 / 88% (100 / 95 / 88) | **53.7%** | 26.5 / 38.0 (wk 2-3) | 1,857 | 35.8 | 0 |

None of the production numbers tried moved a line the right way without moving another the wrong way: more Prestige (`buildingPerW` 30) paid the first rung in week 1 and raised the world level, so the hard odds fell; more Morale service (0.45) moved the median Morale by 0.7 (service is about a fifth of a merc's Morale); more work per level (0.38) brought home production and gold back to main's but more rungs, so hard's odds fell to 46%. The final keeps every production number and lands inside every target.

### Final (r5) against the targets

| line | target | base | final | holds? |
|---|---|---|---|---|
| won e / m / h, 6 x 120 (2nd half) | 97-100 / 90-96 / 85-93% | 99 / 94 / 90% (100 / 97 / 89) | 99 / 95 / 88% (99 / 95 / 91) | yes |
| won e / m / h, 12 x 60 | same | 99 / 92 / 91% | 100 / 95 / 88% | yes |
| shown hard odds, bench wk 41-80 (games 12 x 60 all weeks) | 50-62% | 56.6% (56%) | 53.7% (52%) | yes |
| normal / boss fight s (12 x 60; 6 x 120) | 10-18 / 16-26 | 15.1 / 20.6; 14.5 / 19.5 | 15.1 / 20.4; 14.7 / 19.8 | yes |
| clock without Spirit, normal / boss (12 x 60; 6 x 120) | under 5% | 0 / 3%; 0 / 2% | 0 / 2%; 0 / 1% | yes |
| easy normal fight s | over 4 | 12.9 | 11.9 | yes |
| deaths per 100 weeks (12 x 60; 6 x 120) | 0.8-2.5 | 0.0; 0.1 | 0.0; 0.0 | no (E-0220's rule miss, unchanged) |
| first rung | wk 2-3 | 3, 2, 2, 3, 2, 2 | 2, 2, 2, 3, 2, 2 | yes |
| rungs at 60 / 120 | 25-30 / 37-40 | 28.2 / 39.3 | 26.5 / 38.0 | yes |
| gold at the end | no pile | 1,501 | 1,857 (no pile line fails) | yes |
| pass lines | all | gold-short line fails seeds 4 (55%), 6 (56%) | gold-short line fails seed 4 (42%); quick 2 x 60 one seed (56%) | as before: the same line, one seed |
| ration weeks out (6 seeds: vegetables / water / wood / linen / herbs) | not worse | 7 / 6 / 8 / 82 / 5 | 4 / 5 / 6 / 85 / 42 | herbs worse (seed 4 26, seeds 2-3 7-8): reported |
| mercs left | 0 | 0 | 0 | yes |
| median Morale at week 120; top level | | 48.7; 14 | 35.8; 13 | lower late (below) |

Late Morale is lower in every round (35-41 against 48.7 at week 120; Morale-walled mercs 17% against 16%, inside 10-40%). It is not the tier step's lost service (0.45 service moved it 0.7) and not systematic by seed (`morale.ts`: seed 1 at week 100 49 against main's 40, seed 2 32 against 34). Left for the whole-game balance pass that follows (XP against Morale against Prestige, the designer's note in NOW).

### (d) The Infirmary's Prestige cost (D-0643 item 2)

`costs.ts` on main's ramp (4 + 3 a Morale node bought): the auto-player researches the Infirmary second, after the Mess Hall, in weeks 7-17 (the first injury comes in weeks 3-6), at ◆7, with ◆15-61 free; a player who takes the Tavern (Drink, a leave need) or the Bathhouse first meets it at ◆10 or 13, after both ◆13-16. The ramp is flattened to 5 + 1 (`moraleBase` 4 -> 5, `moraleStep` 3 -> 1): the Infirmary costs ◆6 second, ◆7 third, ◆8 fourth; all six Morale buildings ◆45 (was 69). No cap, no special case.

### What changed

- `P.base.tierStepMod` 0.15 -> 0.05 (D-0643; D-0639 first set it to 0, r0-r1); `P.base.toggleMod` 0.08 -> 0.25 (D-0639).
- `P.prestige.research.moraleBase` 4 -> 5, `moraleStep` 3 -> 1 (the Infirmary near ◆7).
- New `P.quest.warRoomEffPerStep` 0.15: the War Room's star odds read its tier steps off the tier (`board.ts starOdds`), its gold levels and relic a step per 0.15 as before (D-0650).
- `policy.ts`: toggles bought (`HABITS.toggleWant` 45), fed and switched off while short (D-0650).
- No production number moved (tried and rejected: `servicePerWp` 0.5 and 0.45, `buildingPerW` 30, `wpPerLevel` 0.38).
- The Contracts Office's build cost was moved to tier 1 for one cancelled round and reverted (the other builder owns it, D-0644).

## Verdict

Every output toggle pays twice the good it eats at home value, and at +25% (was +8%) the gain is big enough to buy: a Prestige building's toggle turns a few gold of water or linen into 8 to 25 ◆ held. The auto-player on main used none; now it buys, feeds and switches them. With a tier step at +5% (was +15%), the toggles at +25% and the Morale research ramp at 5 + 1 (the Infirmary ◆6 to 8), every E-0220 line holds without moving a production number: quests won 99 / 95 / 88%, hard's shown odds 54%, 26.5 rungs by week 60 and 38 by 120, gold 1,857. Open: a toggle on a building whose tiles are short of inputs eats its good for less than it gives (the draw follows the workers' work), late Morale sits lower than main's (36 against 49 at week 120) and herbs run out more often.

## Next

For the whole-game balance pass: late Morale (35-41 against 49) and herbs; the toggle draw on tiles short of inputs (a rule for the designer: draw on the work the tiles took).
