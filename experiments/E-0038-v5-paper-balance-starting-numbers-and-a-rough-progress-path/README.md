---
id: E-0038
title: v5 paper balance: starting numbers and a rough progress path
date: 2026-11-02
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: On paper, do v5's starting numbers give progress every week, the next goal in reach, and XP, Morale and Prestige growing in step over a rough 240-week path?
verdict: Yes after 17 iterations at 1 WP = 10 gold; the walls were manpower and Prestige-as-a-held-level, not goods, and gold and late goods still pile.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0321 principle 11: pen and paper first, once the concept is built, before tuning in code. The build (D-0323 stage 1) needs starting numbers for `v5/src/engine/params.ts`. A paper path that stalls (weeks with nothing to buy, research or level), or where one of XP, Morale and Prestige walls the others, means the numbers are changed on paper before code. The result is `docs/design/balance.md`.

## Setup

`walk.mjs` (node, no AI, no engine code): a seeded, coarse weekly model of one sensible player over 240 weeks, reading the ported data (`v5/src/engine/data/ledger.json`, `research.json`): every building card, upgrade, need and dread item, good, recipe and research edge. `node walk.mjs --table --seeds 12` prints seed 1's path and 12-seed averages; `node walk-seeds.mjs [iter] [12]` prints one line per seed; `--iter N` replays an earlier iteration's numbers (the `ITER` list holds each iteration's changes).

What it models: goods as one WP pool, but a good exists only once its building, yield and inputs exist (fixpoint over the recipes), and costs need their material rung; Jobs (one worker per need building, Prestige building and Inn, producers to cover demand); split baskets; Morale and Terror from item tiers plus service; Prestige held recomputed weekly from sources; research and upgrade costs in Prestige, goods and gold; wages; XP from work and quests; the level click gated by Morale; rooms and cells; recruits from the Inn and quests kept at a falling rate (0.5 / (1 + week/40), the junk-rate stand-in); quests with budgets, drops, Unknown values, captives, relics, forging, injuries and healing; the Market buying relics and missing goods with idle gold. What it doesn't: combat (win odds fixed at 92 / 78 / 55% by difficulty), skills and traits per merc (job skill = min(level, a cap rising 9 → 15) + gear), the AI. Iterations 1–10 used a greedy wish list; 11–17 a phase goal list with dependencies (section 4 of balance.md describes the player).

## Result

**Iterations** (each fixed the problem the last one showed; numbers in `ITER`):

| # | Problem | Fix |
|---|---|---|
| 1 | Sketches as written (mock research and upgrade costs, Q 0.5, v4 quest and ticket prices). Deadlock week 1: small upgrades spent the starting Prestige; no Mess Hall, levels stuck at 1 for 240 weeks. | Player saves a currency for a blocked higher wish. |
| 2 | Prestige stuck at 7–20: Library's one Lore scribe (if any) is the only growing source; every other buy nets Prestige negative. | A Prestige building's tiers hold Prestige. |
| 3 | Still trapped: research 6–15 and upgrades 3–6 against ~25 held. | Prestige prices rise with node tier (T1 nodes 1); research ramps 4+4n / 8+6n / 2+2·depth+n; early Morale table gentler. |
| 4 | Workshop and Mine cost planks/stone that only they make. | Build pays materials one rung below. |
| 5 | One farmer feeds the base: servers, scribe and Recruiter take the rest (E-0032 had assumed every home worker produces). | Q 0.5 → 0.15; cost ladder sized to slack; quest budget = 2–5 × the squad's home work; v5 Unknown curve; healing 2 + level WP. |
| 6 | Prestige still the lone wall; squads of 2 too early for 5 mercs. | Prestige rate 12/WP, 8 per tier; squad 2 from Lv 6. |
| 7 | Tier steps cost planks to unlock planks. | Every tier-N cost pays tier N−1 materials. |
| 8 | Wages took 60–90% of a one-merc quest's gold. | Wage = 2 × W(level). |
| 9 | Morale caps levels → skill → Prestige → research: closed loop at Lv 5. | 2 Prestige per building standing; research ramps 5+5n, 4+3n. |
| 10 | Stall at Lv 9, Prestige 150, 29k gold idle. | Prestige rate 15; a small Prestige reserve. |
| 11 | The greedy list kept deadlocking on its own order (Prestige spent before the Dormitory, manpower before Prestige). | Phase goal list with dependencies. |
| 12 | 53k gold idle while Prestige walls. | Market sells relics; a placed relic holds its star in Prestige; T3–T4 costs up. |
| 13 | Gold 13–19k idle, goods wall 100 weeks. | Player buys missing goods at the Market (2×); T2–T3 gold costs up. |
| 14 | A seed with both fighters injured sat in debt 200 weeks; manpower locked the Workshop that makes the rooms' planks. | Easy/medium pay 2.5 / 3.5; the Infirmary and material chains take a worker first. |
| 15 | 3 of 12 seeds stall ~100 weeks on Prestige at Lv 9–12 with 15–60k gold. | Relic slots and Market first in tier 2; up to 4 relics a week. |
| 16 | Gold still idle mid-game. | The Trader is staffed when gold tops 20 weeks of wages. |
| 17 | Prestige never binds (free 15–40%); weeks 10–30 Morale the lone wall at Lv 4–5. | Prestige rate 12; Lv 5–9 need 1.5–5 Morale (all-T1 still stops at Lv 9). |

**Final walk** (iteration 17, 12 seeds; seed-1 weeks 1–10 and the full medians are in balance.md section 4; raw tables in `samples/`):

| Wk | Mercs | Captives | Top / mean Lv | Morale | Prestige held / in use | Gold | Stock WP | Need tier |
|---|---|---|---|---|---|---|---|---|
| 10 | 6 | 0 | 6 / 4 | 2.0 | 66 / 50 | 172 | 5 | 1 |
| 30 | 10 | 2 | 9 / 6.0 | 6.2 | 178 / 119 | 1,877 | 9 | 1 |
| 60 | 10 | 5 | 11 / 8.4 | 21 | 337 / 261 | 4,220 | 16 | 2 |
| 90 | 14 | 6 | 13 / 9.3 | 32 | 483 / 422 | 8,675 | 27 | 2 |
| 120 | 14 | 6 | 14 / 10.4 | 45 | 704 / 609 | 1,246 | 30 | 3 |
| 180 | 15 | 9 | 16 / 12.2 | 75 | 850 / 848 | 2,321 | 536 | 3 |
| 240 | 18 | 9 | 18 / 13.4 | 97 | 1,029 / 910 | 1,809 | 1,870 | 3 |

- Progress: 0–3 no-progress weeks a seed, never two in a row; longest big drought 2–11 weeks (median 4); big events per 30 weeks 118 → 131 → 113 → 121 → 93 → 70 → 64 → 38.
- Levels: top merc Lv 9 in weeks 20–39, Lv 14 in 107–174, Lv 18 in 190–226 (7 of 12 seeds; the rest end at 15–17).
- In step: Morale-walled mercs 19% on average; the wanted purchase waits on goods 47%, Prestige 29%, gold 23% of blocked weeks.
- Still off: gold peaks mid-game (median about 10k, up to 26k; seed 10 holds 19k at week 120); goods reach about 1.9k WP by week 240; supply/demand runs 1.0–1.2 mid-game and 1.5 late (D-0302's 1.2–1.35 band is not held); Prestige dips the weeks its workers quest; one seed's big drought hits 11 weeks.

## Verdict

The concept balances on paper at **1 WP = 10 gold**: with the numbers now in balance.md, every seed progresses every week, growth slows (118 → 38 big events per 30 weeks) and never stops, and Morale, Prestige, goods and gold each bind some of the time. The original sketches failed for structural reasons the designer's tables hid: manpower (one worker per need and Prestige building) is the real wall, so baskets must be small (Q 0.15) and rooms and captives gate growth; Prestige as a held level makes every non-Prestige buy net negative, so the opening needs cheap tier-1 Prestige prices, a staffed Garden by week 3 and 2 Prestige per building; and material chains must pay one rung below. Gold and late goods still pile; that and the foe table are the bench's first jobs (D-0323 stage 5).

## Next

Stage 5 bench: tune the foe table first (the walk fixed win odds), then gold sinks mid-game and tier-4 pacing so goods stop piling; check the auto-player against the risks in balance.md section 4.
