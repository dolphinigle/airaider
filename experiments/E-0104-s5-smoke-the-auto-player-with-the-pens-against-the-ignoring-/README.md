---
id: E-0104
title: S5 smoke: the auto-player with the pens against the ignoring player (BT-011), 3 seeds x 60 weeks
date: 2026-11-07
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does the stage S5 auto-player use the pens without a crash, and does the player that ignores the pens and the forge (HABITS.ignoreOptional) still climb the Prestige ladder?
verdict: Both play 60 weeks on seeds 1 to 3 with no crash, no STUCK and no NaN; the ignoring player pays 31 / 28 / 29 rungs by week 60 against 38 / 36 / 37 for the normal player. A smoke, not a balance result (BT-011 owns the tuning).
decisions: [D-0438]
commit:                   # the S5 commit on code/night-2026-11-07 (v5: D-0428 GUI ...)
---

## Question

Stage S5 (D-0428 finish) adds the auto-player's pen habits and a switch for the BT-011 semi-optional bench: a player who never builds the pens and never forges. Acceptance asks only that the ignore-mode run of 60 weeks on 3 seeds completes and reports its Prestige reach. Nothing here is tuned; a crash, a STUCK week or a NaN would fail it.

## Setup

Night worktree, branch `code/night-2026-11-07`, the S5 working tree. AI off (the bench is always offline).

- `npm run -s cli -- bench --seeds 3 --weeks 60 --ignore` (the ignoring player)
- `npm run -s cli -- bench --seeds 3 --weeks 60` (the normal player, same seeds)

Outputs in `samples/` (the board-odds lines cut).

## Result

| | seed 1 | seed 2 | seed 3 |
|---|---|---|---|
| ignore: rungs paid by week 60 | 31 | 28 | 29 |
| normal: rungs paid by week 60 | 38 | 36 | 37 |
| ignore: Prestige held / in use at week 60 | 770/710 | 719/631 | 752/613 |
| normal: Prestige held / in use at week 60 | 1144/1002 | 1060/847 | 1084/1022 |
| ignore: top level, mercs, thralls | 13, 16, 0 | 11, 17, 0 | 12, 17, 0 |
| normal: top level, mercs, thralls | 13, 20, 9 | 12, 16, 9 | 13, 20, 13 |

- Ignore mode: no Captives' Yard, no Captive Quarters, no relic forged on any seed; every Material sold; the Smithy still built (its goods). Gap under 4 weeks in 82 / 83 / 63% of the weeks (the pass line is 80%). 40.4 s per 100 weeks.
- Normal mode: the Yard on 3 of 3 seeds (first captive held, median week 15); 52 captives sold at the Market floor (3144 gold), 9 sold to a Captive buyer (944 gold), 31 upgraded to thralls; 10 captive tickets bought at the Market (1112 gold), so the captives' gold net of those tickets is 2976; only 30 skill XP trained at the Pit over the three seeds. 58 relics forged. 94.9 s per 100 weeks.
- No STUCK, no ERROR, no NaN in either run.

## Verdict

The S5 auto-player plays the pens end to end and the ignoring player still climbs the ladder, later (about 7 to 9 rungs behind at week 60). D-0428 item 9's line holds in this smoke. BT-011 owns whether the gap is the right size.

## Next

For the balancer (BT-011): Pit lessons barely run. The normal player upgrades a captive whenever a cell is free and the fee is affordable, so the pens are nearly always empty, and few rosters hold Intimidation for the Pit's Trainer. Whether training captives ever beats selling or upgrading them (D-0428's "hollow" worry) needs a tuned upgrade fee and Pit rate before it can be judged.

## Re-run after the S5 review fix

The S5 review found the ignoring player still bought premium Material tickets (and sold them at the floor), and that the auto-player's plain captive-ticket buy did not check for a free pen. After the fix (`marketAct`: the ignoring player houses no captive and no Material; a plain captive ticket needs a free pen) both runs were re-played and the samples replaced. The normal run's play is unchanged on these seeds (the full-pens buy never came up); its captive gold now nets out the 10 Market captive tickets (1112 gold). The ignoring run changed on seed 3 only: 29 rungs by week 60 (was 28), gold 2841 at the end (was 1584), the gap under 4 weeks 63% (was 67%). The tables above carry the re-run's numbers.
