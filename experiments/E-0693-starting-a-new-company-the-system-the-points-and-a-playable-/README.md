---
id: E-0693
title: Starting a new company: the system, the points, and a playable try-out
date: 2026-12-27
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the designer's prices, is a rolled avatar worth the same as a built one?
verdict: No. A roll as in the game is worth about 58 points in the middle and 100 at the best of 20; the designer keeps free rolls and lets creating start at 40, aim for 100 and stretch to 160.
decisions: [D-1103]
commit:
---

## Question

The designer ruled two ways to make the avatar: free re-rolls, or 30 points to spend (D-1103 points 904, 907). If a roll is worth far more than 30, nobody builds.

## Setup

`page/roll.js`: v5's roll (`roster/index.ts` newMerc: slots, star curve, combat skills, attribute odds, traits) in whole attribute points, priced with points 907 to 909; scars and other marks are left out. `node worth.mjs`: 200,000 founders and 200,000 recruits. `gather.py`: 72 finished people (E-0564, the splashes of E-0626), all 165 voices (E-0684), into `raw/page/`. `page/` is the page's source; `node look.mjs` checks the try-out's rules and takes screenshots.

## Result

| | Average | Middle | One in ten under | One in ten over | Best of 20 rolls |
|---|---|---|---|---|---|
| Founder, rolled as in v5 | 59.1 | 57 | 36 | 84 | 98 |
| Recruit | 44.6 | 43 | 22 | 69 | 83 |

- 4% of founders are worth less than 30; 0.7% exactly 30, 1.6% exactly 70, 0.2% exactly 100. So "roll until it is worth the points" takes at most a few hundred tries in code, at once.
- The try-out: 160 rolls at 30, 50, 70 and 100 points were all worth exactly that, each companion 45, and somebody could always fight, cook and recruit.
- The most a player can have on day one: 30, and 40 from four attributes at 5, and 15 from bad traits inside a merc's limits: 85.
- A finished person's sheet holds the splash at the left (to about 940 of 1,254 pixels) and the four faces at the right: cut there before using one.

**Round 2 (points 2902 to 2909).** The designer chose the game's own ticket roll, with a filter for gender and race; the fixed worth is dropped. The page's "Rolling" tab does that; `look.mjs` rolled all three people 400 times: your 4★ fighting skill, the cook, the leader and the filters held every time. Creating from scratch stays as a rough form, designed last.

**Round 3 (points 2912, 2914).** No forced combat skill: 40% of your rolls have none, and in 1 start of 10 none of the three has one. With the final prices (points 2914 to 2920: 5★ 36, a start of 40) a founder's middle is 58, the best of 20 rolls 100, a recruit's middle 42. The most points back on day one: 56, since a bad trait gives half (point 2918).

**The points page (29 December):** https://claude.ai/artifact/KFYd1jCCZnsdijm5xHRWz2, made by `python3 points/build.py OUT`, checked by `node points/look.mjs OUT SHOTS`: the prices from `page/roll.js`, totals of 40, 100, 193 and 299, and the clickable interface of E-0694. All five attributes at 5 with the worst traits give back 66, not 56.

**Attribute steps 3, 6, 12, 24, 48 (point 3750):** 11 to 15 cost 3, 9, 21, 45, 93 in all. Rolls by the new prices: yours 57 in the middle, the best of 20 rolls 104; a recruit 40. Then the good body and mood traits at 8 and 20 (point 3751); the rolls stay about the same.

## Verdict

The system is accepted (D-1103 point 2925): docs/design/new-company.md. A roll and a creation are not worth the same, and need not be: rolling is luck, creating is one exact person, and finished goals close the gap.

## Next

The screens' concept art ("For the concept art" in new-company.md).
