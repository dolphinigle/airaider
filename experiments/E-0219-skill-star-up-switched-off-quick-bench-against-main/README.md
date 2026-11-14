---
id: E-0219
title: Skill Star-up switched off: quick bench against main
date: 2026-11-15
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With Skill Star-up switched off (D-0632), does losing star growth and its gold sink break quest odds, deaths, gold or the Prestige ladder over 120 weeks?
verdict: Nothing breaks without star growth (6 seeds x 120 weeks): hard quests 90% won, no deaths, the same Prestige, gold no higher; no number tuned
decisions: [D-0632]           # decisions it led to or proposed, e.g. [D-0005]
commit: code/no-starup
---

## Question

D-0632 (designer): a skill's star no longer rises for gold and goods; `P.starUp.on` is false, the engine lists no star-up and the auto-player buys none. Until the rare endgame item exists (FT-010), stars stay at the roll. This is the builder check level "economy change: one quick bench", not a balance pass: it asks only whether anything breaks without star growth (late hard quests unwinnable, deaths up, gold piling up with no sink, the ladder slowing). A clear break would be reported to the coordinator; no number is tuned here.

## Setup

Worktree `code/no-starup` (main `a8cbe354` plus the flag), AI off. Both arms run the same code, so the only difference is the flag: on (`--set starUp.on=true`, main's behaviour: the golden replays byte for byte with it on) and off (the default now). From `v5/`, each under the machine's heavy lock:

    npm run -s cli -- bench --seeds 6 --weeks 120 --jobs 2 --set starUp.on=true --dump raw/on.json > raw/on.txt
    npm run -s cli -- bench --seeds 6 --weeks 120 --jobs 2 --dump raw/off.json > raw/off.txt
    node summarise.mjs on=raw/on.json off=raw/off.json

Seeds 1-6 x 120 weeks. The bench's `--dump` gained one field for this record: `star`, each merc's best skill star at the end (`unitStar`). `summarise.mjs` (in this folder) counts quests won by difficulty (all weeks and weeks 61-120), deaths, gold at the end, Prestige rungs at the end and the mean best-skill star of the roster at the end.

## Result

Seeds 1-6 x 120 weeks, the same code, the flag on (main) and off (raw `raw/on.txt`, `raw/off.txt`, dumps `raw/*.json`). The on arm took 8 min with `--jobs 2`; the off arm about the same.

| | on (main) | off (D-0632) |
|---|---|---|
| quests won easy / medium / hard, all weeks (taken) | 99 / 93 / 87% (144 / 336 / 237) | 100 / 95 / 90% (175 / 303 / 238) |
| the same, weeks 61-120 | 99 / 94 / 88% (73 / 170 / 116) | 100 / 96 / 94% (103 / 139 / 116) |
| quests won, all | 92% (663 / 717) | 95% (677 / 716) |
| deaths (injury) / left over Food or Drink | 0 / 0 | 0 / 0 |
| gold at the end, seeds 1-6 (mean) | 1133, 1658, 2787, 1183, 1865, 2884 (1918) | 2168, 3579, 582, 1618, 773, 1429 (1692) |
| Prestige rungs at week 120, seeds 1-6 (mean) | 40, 41, 35, 36, 37, 40 (38.2) | 38, 38, 33, 37, 38, 45 (38.2) |
| mean best-skill star of the roster at the end (top merc) | 2.93 (4.5 to 5★) | 2.91 (4.5 to 5★) |
| star-ups bought (gold) | 93 (9,486 g, 2-4% of gold spent at home) | 0 |
| pass lines (balance.md §2) | all yes | all yes |
| starting roster alive at the end | 18 / 18 | 18 / 18 |

Key observations:
- **Star-ups were a small sink on main.** The auto-player's 93 steps went to 1½★ (60), 2★ (27) and 2½★ (6) only, on low skills near their cap, from week 33 to 54 onward; nothing above 2½★. The roster's mean best-skill star at the end moves by 0.02, inside seed noise, because a unit's best star comes from the roll and recruiting, not from these cheap steps.
- **Nothing breaks without it.** Hard quests are not unwinnable late (88% on, 94% off in weeks 61-120); no deaths in either arm; the Prestige ladder ends at the same mean (38.2 rungs); every pass line holds; no gold pile (the bench's gold-pile weeks are 0-1 on both).
- Gold at the end swings by seed in both directions (the mean 1,918 on, 1,692 off): once the auto-player's plans diverge at the first star-up week, the seeds play different games; losing a 2-4% sink does not show as gold piling up.

## Verdict

Switching Skill Star-up off (D-0632) breaks nothing: over six seeds and 120 weeks the quests are won as often or a little more (easy 100, medium 95, hard 90%; weeks 61 to 120: 100 / 96 / 94), nobody dies, the Prestige ladder ends at the same rung (38.2) and gold at the end is no higher (1,692 against 1,918). Star-up was a small sink (93 steps, 2 to 4% of home spending, nothing above two and a half stars). No number is tuned. Merged to main 2026-11-15.

## Next

Optional. The follow-up it suggests.
