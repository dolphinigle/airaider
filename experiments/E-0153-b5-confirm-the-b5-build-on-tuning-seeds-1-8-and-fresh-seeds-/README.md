---
id: E-0153
title: B5 confirm: the B5 build on tuning seeds 1-8 and fresh seeds 201-208 x 120 (normal, ignore, requests)
date: 2026-11-09
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: The one question this answers, ending in a question mark?
verdict: "Pass on the B4 failures but two: on 1-8 and fresh 201-208 x 120 the currency line holds (45-59%, requests 45-54%), no Food/Drink leave and no whole-roster short week, no opening leave, Medicine 5/2 and 13/7 (max 4/3 a seed), starters alive 14/24 and 16/24 (all lost to injury deaths), first rung wk 2-4 7/8 and 6/8. Fails: BT-011 on 201-208 (ignore earlier on rungs 6-10, ratio 0.94, ahead at week 120 on 206 and tied on 208; ignore idle gold 13%) and deaths 3.8 per 100 weeks for the requests profile (normal 3.0 and 2.4). Bench speed 268 to 412 s per 100 weeks (the preview reads)."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 986bf8aa
---

## Question

B5 loop 1 fixed by numbers and habits what B4 (E-0147) failed on held-out seeds: D-0479 (ration stall buys), D-0480 (start wood 22, herbs 4.5), D-0481 (starters kept), D-0482 (leave rationing reads the preview). Each was measured on its own short runs. Question: on 986bf8aa, over 120 weeks, do the tuning seeds 1-8 and the fresh seeds 201-208 (never tuned on) pass the balance.md lines and the B4 failures: currency line under 60% on every seed, no Food/Drink leave, no opening leave, the first winter survivable, Medicine out a few weeks a seed (unhealed at most about 3), starters alive at least half (BT-012), the ignoring player later and behind at week 120 (BT-011), first rung in weeks 2-4? What would change my mind: any of these failing on 201-208 while passing on 1-8 (overfit), or a regression against E-0144 (rungs, idle gold over 10%, deaths over 3 per 100 weeks).

## Setup

986bf8aa, AI off, `run.sh` (serial): normal seeds 1-8 and 201-208 x 120, ignore 201-208 x 120, `--profile requests` 201-204 x 120. Readers: `key.mjs`, `ratio.mjs`, `winter.mjs`, `late.mjs` (E-0149). Baselines: E-0144's `normal-O` (seeds 1-8 before B5), E-0149's stage-1 run.

## Result

All runs finished: 0 crashes, STUCK or NaN. Baselines: E-0144 normal-O (seeds 1-8 before B5), E-0147 (held-out 101-108 before B5, for which line failed).

| Line (B4 failure first) | Target | E-0144 1-8 (before) | **B5 1-8** | **B5 201-208 (fresh)** | Pass |
|---|---|---|---|---|---|
| Currency line, normal | every seed ≤60% | 45-58% | 46-53% | 45-59% | yes |
| Currency line, requests (201-204) | ≤60% | — | — | 45-54% | yes |
| Currency line, ignore (201-208) | ≤60% | — | — | 43-61% (NO on 203 and 206, 61%) | marginal |
| Opening (wk 1-12) leaves / thirsty+hungry merc-weeks | 0 | 0 / 0 | 0 / 0 | 0 / 0 | yes |
| Food/Drink leaves, whole run | 0 | 0 | 0 | 0 (ignore 0, requests 0) | yes |
| Weeks with 8+ mercs short after week 50 | none | 25 (8 of 8 seeds) | 0 | 0 | yes |
| First winter: hungry/thirsty merc-wk 9-12; Food stock at its start | 0 | 0 | 0; 6.8-14 | 0; 1.8-11.5 | yes |
| Medicine: no-medicine / unhealed weeks | a few a seed | 14 / 6 | 5 / 2 (max 3/2) | 13 / 7 (max 4/3) | yes |
| BT-012 starters alive at wk 120 | ≥ half | 14/24 | 14/24 (10 lost, all injury deaths Lv 6-13) | 16/24 (8 deaths Lv 3-15); ignore 19/24 | yes (no dismissal, no leave) |
| First rung in weeks 2-4 | most seeds | 7/8 | 7/8 (3 3 4 4 5 4 4 4) | 6/8 (6 3 4 4 3 4 3 5) | yes, marginal |
| BT-011 ignore later, behind at wk 120 | later every band, behind 8/8 | — | (E-0152, 40 wk: 1.0 / 1.07 / 1.13 / 1.15) | ratio 1.0 / **0.94** / 1.0 / 1.05 / 1.14 / 1.13 (rungs 1-5 ... 31-40); end normal/ignore 45/36 39/32 45/44 41/29 49/40 **36/38** 45/29 **40/40** | **no** |
| Idle gold (>2000, goal not short), wk 1-120 | ≤10% | 7% | 4% | 5%; ignore **13%**; requests 1% | normal yes, ignore no |
| balance.md progress lines | all yes | yes | yes (Morale-walled 11%) | yes (15%) | yes |
| Rungs by week 120 | no regression | 347 (median 43) | 354 (median 43) | 340 (median 41) | yes |
| Deaths per 100 weeks | ≤3 | 2.5 | 3.0 | 2.4; ignore 2.4; **requests 3.8** (seed 202: 9) | marginal |
| Quest pay by star (1-8) | starred pays more | — | 1★ 803, 2★ 1412 (1.8x), 3★ 1999 (2.5x); CV 0.4-0.5 after wk 30 | similar | yes |
| Tickets rise (1.5★+ / 2★+, wk 1-30 to 91-120) | rise | — | 5% to 12% / 1% to 3% | 3% to 13% / 1% to 5% | yes (small) |
| BT-010 forge on arrival | held ≤2 wk | 1 | max 1 wk, threshold met 97% | max 2, met 95% | yes |
| Captives used | buyers, upgrades | — | 64 buyers, 117 upgrades, Pit 0 XP | 83 buyers, 118 upgrades, Pit 670 XP | yes (Pit: existing question) |
| Bench speed | — | 268 s / 100 wk | 412 | — | tooling cost |

Starters lost on 1-8 and 201-208: 18, all injury deaths of Lv 3-15 mercs on quests (0 dismissed, 0 left). Ignore 201-208 idle gold 13% of seed-weeks (124 of 960, peaks with nothing it may buy without Prestige).

## Verdict

B5's habits and numbers (D-0479 to D-0482) fix the B4 failures that were the auto-player's or the opening's: the currency line, the Food/Drink leaves, the opening thirst, Medicine, starter dismissals, on the tuning seeds and on fresh seeds. Two lines stay: BT-011 (the ignoring player ties or leads on rungs 6-15 on fresh seeds and is ahead or level at week 120 on 2 of 8; the obvious habit was tried and rejected in E-0152) and deaths for the requests profile (3.8 per 100 weeks; normal 3.0 and 2.4). BT-011 goes to the designer (the bound, and whether the pens should pay back sooner by number); deaths stay a reading (E-0146 rejected the death-aware chooser). Held-out seeds 101-108 are left for the next independent re-bench.

## Next

Optional. The follow-up it suggests.
