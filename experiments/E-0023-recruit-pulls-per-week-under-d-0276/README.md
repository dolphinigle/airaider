---
id: E-0023
title: Recruit pulls per week under D-0276
date: 2026-10-26
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With cheap common 1★ recruit tickets (D-0276), can a normal week pull 1–2 recruits, and what share of a week's income is one 1★ ticket?
verdict: Yes at R(1★) = 2.5 — about 0.45 free recruit tickets a week plus a 1★ ticket at 13–24% of a week's income (8–10 gold) gives 1–2 pulls; R(1★) = 4 left it at 35% early.
decisions: [D-0276, D-0274]
commit:
---

## Question

D-0276 wants 1–2 recruit pulls in a normal week (Darkest Dungeon offers 4–5 recruits a week), from common 1★ recruit tickets (a check can pay one) and a cheap price. Is a 1★ ticket at most about a fifth of a week's income, and how many free ones come in?

## Setup

`pulls.ts` (this folder): the auto-player (`src/cli/policy.ts` campaignPick), seeds 11, 22, 33, 44, 55, 66, 30 weeks each; per week band: gold income and spending, recruit tickets earned (not bought), bought, pulled, and the Merchant's plain 1★ recruit price. Run from `v4/`: `npx tsx ../experiments/E-0023-recruit-pulls-per-week-under-d-0276/pulls.ts`. Built on D-0274 (the pull ladder, half-star stock) + D-0276 (check pass outcome `ticket`, weight 2).

## Result

Per week, by week band:

| build | weeks | income | 1★ price (% of income) | recruit tickets earned | bought | pulled |
|---|---|---|---|---|---|---|
| before (R(1★) 20) | 1–5 | 33 | 64 (~190%) | 0.43 | 0.27 | 0.60 |
| | 6–10 | 52 | | 0.10 | 0.00 | 0.07 |
| | 11–20 | 68 | | 0.17 | 0.05 | 0.25 |
| | 21–30 | 51 | | 0.12 | 0.02 | 0.12 |
| R(1★) 4, step 1.59 | 1–5 | 37 | 13 (35%) | 0.50 | 0.40 | 0.90 |
| | 6–10 | 72 | | 0.53 | 0.03 | 0.03 |
| | 11–20 | 69 | | 0.38 | 0.05 | 0.45 |
| | 21–30 | 59 | | 0.38 | 0.02 | 0.28 |
| **R(1★) 2.5, step 1.686** | 1–5 | 37 | 8.9 (24%) | 0.47 | 0.47 | 0.93 |
| | 6–10 | 70 | 9.9 (14%) | 0.40 | 0.00 | 0.00 |
| | 11–20 | 76 | 10.0 (13%) | 0.52 | 0.00 | 0.47 |
| | 21–30 | 72 | 10.0 (14%) | 0.37 | 0.02 | 0.40 |

- Free recruit tickets went from 0.1–0.4 to about 0.4–0.5 a week (the check outcome and the free generic ticket).
- Income rose 10–40% after week 5: cheaper tickets leave more of each quest's value as gold (tickets are capped at 75% of V).
- The auto-player's pulls stay low because it pulls and buys only when it has a free bed and a roster under 8. It understates a player who pulls to scout and swaps out weak mercs (dismissing is free).

## Verdict

R(1★) = 2.5 with one steeper recruit curve (×1.686 a half star, 5★ still about 163) meets D-0276: about half a free ticket a week plus one bought at about 15% of income gives 1–2 pulls a week. Recruit Merchant prices at Lv 1: 1★ 8, 2★ 23, 3★ 65, 4★ 184.

## Next

The balance pass: the auto-player should pull every recruit ticket and swap a recruit in for a weaker merc, so the sim measures pulls as a player makes them.
