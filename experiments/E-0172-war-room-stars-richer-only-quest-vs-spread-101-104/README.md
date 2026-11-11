---
id: E-0172
title: War Room stars richer only: quest profile against spread on seeds 101-104 x 120
date: 2026-11-10
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With quest.starFoeFactor 1.05 -> 1.0 (a War Room star makes a card richer only, D-0507 item 3, D-0518), does the quest profile (all-in War Room) earn at least the spread profile's quest gold a week and rungs on held-out seeds 101-104 x 120 (BT-009)?
verdict: "Yes: at starFoeFactor 1.0 the quest spec earns 750 quest gold a week against spread's 635 (+18%) and pays 156 rungs against 155 on 101-104 x 120; at 1.05 it was already ahead in gold (732 vs 626, +17%) but behind in rungs (154 vs 157). The change itself is small (+2% quest gold, +2 rungs for the quest spec; late band 91-120 +18%); no new rule needed."
decisions: [D-0518]
commit: code/pressure 9c98a555 plus the D-0518 change (committed with this record)
---

## Question

D-0507 item 3 (Claude's call, left to Claude by the designer): a War Room star should make a quest card richer only, so speccing into quests is never punished for starring. E-0160 had the quest spec 10% under spread in quest gold on 101-104 (748 against 835 a week, rungs 158 against 168) at `starFoeFactor` 1.05. This stage changes that one number to 1.0 (`budgetPerStar` stays 0.4; the 4th board card is cut from this queue: prototype, core game).

What would change our minds: if the quest profile still trails spread in quest gold a week after the change, no new rule is added here; the gap goes to the designer. A crash, STUCK or NaN means a bug.

## Setup

Code: branch `code/pressure`, the D-0512 bench, AI off (bench default). `run.sh` runs, serially under the heavy-process lock, `npm run -s cli -- bench --seeds 4 --from 101 --weeks 120 --profile quest|spread`, first the new build (1.0), then the old number for comparison with `--set quest.starFoeFactor=1.05`. Output in `raw/` (gitignored).

## Result

4 runs x 4 seeds x 120 weeks, no crash, STUCK, NaN or error line; every balance.md pass line yes on all four runs.

**Quest gold a week (bench "gold in a week by avenue", per seed 101 / 102 / 103 / 104, mean) and rungs by week 120:**

| run | quest gold a week | mean | rungs (sum) |
|---|---|---|---|
| quest spec, 1.0 (new) | 858 / 867 / 707 / 566 | **750** | 40+43+40+33 = **156** |
| spread, 1.0 (new) | 751 / 674 / 703 / 411 | **635** | 42+39+37+37 = **155** |
| quest spec, 1.05 (old) | 772 / 633 / 832 / 691 | 732 | 41+36+38+39 = 154 |
| spread, 1.05 (old) | 790 / 670 / 645 / 400 | 626 | 41+40+39+37 = 157 |

All gold a week (quest + requests + other): quest spec 793 against spread 702 (new); 778 against 687 (old).

**By 30-week band (quest gold a week, mean over seeds):** quest spec new 197 / 707 / 920 / **1175**; old 194 / 758 / 976 / 999. Spread new 183 / 654 / 771 / 931; old 183 / 644 / 761 / 917. The quest spec's late band gains most (+18% in weeks 91-120); its 31-90 bands lose a little (seed noise: seed 103 fell 832 -> 707 while 102 rose 633 -> 867).

**Quests by band, quest spec (at the Morale gate / win % / hard share):** new 49% 91% 38% · 16% 96% 34% · 24% 97% 33% · 30% 92% 34%; old 47% 92% 39% · 13% 93% 52% · 22% 97% 41% · 21% 93% 34%. Spread new 46% 90% 39% · 16% 96% 40% · 26% 93% 28% · 34% 99% 24%.

**WP golden first difference (checked before regenerating):** seeds 1, 3, 4, 6 match (their auto-player runs no starred quest in 60 weeks); seed 2 first differs at week 46 done, the first starred quest it runs (medium L10 2★: the fights end the same, the later checks roll differently on the shared rng, paid 1042 -> 860), seed 5 at week 52 done, its first starred quest (hard L9 3★, a merc ends at 91 HP instead of 301). Both are the intended change.

## Verdict

BT-009 holds on 101-104: the quest spec out-earns spread in quest gold by 18% and matches it in rungs. At this HEAD it already led in gold at 1.05 (E-0160's -10% was an older build), so the number's own effect is small (+2% quest gold, +2 rungs), mostly late. Kept: a star is richer only (D-0518). No 4th card and no new rule. Seed spread is large (quest gold 566-867 a seed), so four seeds tell direction, not size.
