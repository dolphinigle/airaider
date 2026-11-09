---
id: E-0143
title: B3 opening probe: why the first Prestige rung comes late (seeds 1-8 x 16)
date: 2026-11-09
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Why does the first Prestige rung come in weeks 5-11 on 6 of 8 seeds (target 2-4), why is Morale negative through the first winter, and does a bigger starting stock of build wood (or gold) fix both without making the opening trivial?
verdict: "Wood, not Prestige, walled the opening: the start's 9 wood paid the Library, the Farm and the water yield, and the Mess Hall and the Garden waited on one Laborer (seed 8: no Mess Hall by week 12, every merc Lv 1, Morale -2.5). Wood 16 + gold 100 + rung 0 at 30 (was 32) puts the first rung in weeks 2-4 on 7 of 8 tuning seeds (was 2) and 27 of 32 on seeds 9-40 (was 3), never week 1, the Mess Hall by week 4 on 8 of 8 (median 2), Morale at weeks 10/12 1.7/1.7 (was 1.4/-1.6), no leave; confirmed at 120 weeks in E-0144."
decisions: [D-0478]             # decisions it led to or proposed, e.g. [D-0005]
commit: 2bdd0986          # the commit or tag of the code it ran on, if any
---

## Question

B1 (E-0132) found the first rung late on 6 of 8 seeds (weeks 4 4 10 9 11 5 7 11); E-0139's committed numbers keep that, and Morale's median is -1.7 at week 5 and 1.4 at week 10 (the first winter is weeks 9-11). Hypothesis from a week-by-week probe (probe.ts on seeds 3, 5, 8): wood, not gold or Prestige, is the opening's wall. The start's 9 wood (6 build + about 7 weeks of the Hygiene ration) pays the Library, the Farm and the water yield; the Mess Hall and the Garden (the second Prestige source, research already paid) then wait on one Laborer who splits wood and water, so seed 8 has no Mess Hall by week 12, Morale -2.5 and every merc at Lv 1 for 12 weeks. What would change my mind: if more starting wood goes to rooms and slots instead of the Mess Hall and the Garden (first rung still late), or if it makes the first rung come from the starting baseline alone (week 1), or if the first winter stops being felt (no thirsty/hungry weeks, no Market buys) on every seed.

Pass for a variant: first rung weeks 2-4 on at least 7 of 8 seeds, never week 1; Mess Hall by week 4 on most seeds; Morale median at week 10 at least 1.5 (Lv 3's gate); 0 leaves in 16 weeks; gold at week 12 not above twice the baseline (the opening stays tight).

## Setup

HEAD 2bdd0986 (D-0477 committed), AI off. `sweep.ts` (this folder) plays seeds 1-8 x 16 weeks with the auto-player and prints, per seed, the first rung week, the week the second Prestige building's output first counts, the weeks the opening buildings stand, Morale and the top level at weeks 5/10/12/16, wood-at-zero weeks, hungry/thirsty merc-weeks and leaves. Variants by `--set` (run.sh); output in raw/.

## Result

Probe (probe.ts, seeds 3, 5, 8 x 12 on the committed numbers): wood sits at 0-2 from week 2 to 11 on all three; seed 8 builds no Mess Hall in 12 weeks (Morale -2.5, every merc Lv 1), seed 5 builds it in week 10 (Morale -1.9, every merc Lv 1 through week 12); the Garden (the second Prestige source, research paid in week 2 on seed 5) stands only in week 12; Prestige held 27-31 (a lone Library 27-28 plus rooms) against rung 0 at 32. Gold was also short on the poor seeds (seed 4/5: 29-104 gold in weeks 2-7, the Market's build ahead of the Mess Hall).

Sweep, seeds 1-8 x 16 (raw/*.txt). First rung week by seed, Mess Hall week, Morale median at weeks 5/10/12, leaves:

| variant | first rung by seed | in wk 2-4 | Mess Hall (median) | Morale 5/10/12 | top Lv wk 12 | leaves |
|---|---|---|---|---|---|---|
| base (wood 9, gold 60, rung 0 at 32) | 4 4 10 9 11 5 7 11 | 2/8 | 3 (8, 10, none on 3 seeds) | -1.7 / 1.4 / -1.6 | 4 3 5 4 1 3 4 1 | 0 |
| wood 14 | 4 4 8 5 9 5 7 5 | 2/8 | 3 | 0.7 / 1.6 / 1.7 | 5 3 3 5 4 3 4 2 | 0 |
| wood 19 | 4 4 4 5 7 5 6 5 | 3/8 | 3 | 0.8 / 1.5 / 1.6 | 4 4 3 4 3 3 4 3 | 0 |
| wood 14, gold 90 | 3 5 4 4 9 4 4 4 | 6/8 | 2 | 1.4 / 1.4 / 1.4 | 4 3 6 4 3 5 3 3 | 0 |
| wood 14, gold 90, Prestige research base 3 | 4 5 4 4 9 4 4 4 | 6/8 | 2 | 1.4 / 1.4 / 1.8 | 4 4 6 4 3 5 4 3 | 0 |
| wood 14, gold 90, rung 0 at 30 | 3 4 3 4 7 4 4 4 | 7/8 | 2 | 1.4 / 1.4 / 1.5 | 4 3 6 4 4 5 3 3 | 0 |
| wood 16, gold 100 | 4 4 4 7 5 4 4 4 | 6/8 | 2 | 1.6 / 1.7 / 1.8 | 5 3 5 4 5 4 5 3 | 0 |
| wood 16, gold 120 | 4 4 4 4 5 4 4 4 | 7/8 | 2 | 1.1 / 1.3 / 1.4 | 4 4 6 4 4 3 3 3 | **1 (seed 8 over Food, 23 hungry merc-weeks)** |
| **wood 16, gold 100, rung 0 at 30** | 3 3 4 4 5 4 4 4 | **7/8** | 2 | 1.4 / 1.7 / 1.7 | 3 3 5 4 5 4 5 3 | 0 |

Seeds 9-40 x 12 (robustness, not the held-out 101-108): base first rung in weeks 2-4 on 3 of 32 (median 6, one seed none by week 12), Mess Hall median 4 (7-12 on 9 seeds, none on 2), Morale 10/12 1.4/1.5, thirsty merc-weeks 55, no leave; wood 16 + gold 100: 15 of 32 (median 5), 26 by week 6, Mess Hall median 3, Morale 1.8/1.8, thirsty 28, no leave; **plus rung 0 at 30: 27 of 32 (median 3), none in week 1, 31 by week 6, no leave.**

Why the rung still waits without the 30: the second Prestige building needs a Nature holder (the Garden's Gardener), which the Farm's Farmer takes first, and on small rosters the only Scribe goes on quests every other week (seed 10: held 2 against 25 in use in weeks 5 and 7). With rung 0 at 30 the first rung is the staffed Library plus two Prestige-holding buys (rooms, slot copies, the Library's effectiveness): the player's own buys, not the Library alone (26-28 at tier 1 in weeks 1-4).

## Verdict

The opening's wall was wood; a bigger start fixes the Mess Hall and Morale, and rung 0 at 30 puts the first prize in weeks 2-4 for most seeds without the Library alone paying it. The numbers go to E-0144 for the 120-week check (normal and ignoring player).

## Next

E-0144: the chosen opening (wood 16, gold 100, rung 0 at 30) at 8 x 120 for the normal and the ignoring player, plus the pens at build tier 1.
