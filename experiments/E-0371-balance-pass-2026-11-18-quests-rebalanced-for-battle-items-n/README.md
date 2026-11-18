---
id: E-0371
title: Balance pass 2026-11-18: quests rebalanced for battle items, new goods values, gold roads, BT-008 sinks
date: 2026-11-18
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can quest odds by difficulty and pack (empty / wrong / right / right + matched) be brought to the Quest Rework's targets, with battle items actually packed in play, quests still the best gold road beside the Contracts Office and relic sales, and the repeatable gold levels a real sink?
verdict: Playable and packing matters (a third of hard quests packed, right pack +25-50 points over empty, rungs at main's); the targets' empty ~10% is out of reach with D-0983's item sizes (39/35% medium/hard), an open design question (BT-014)
decisions: [D-0998, D-0999]             # decisions it led to or proposed, e.g. [D-0005]
commit: c494dfcf8 (benches; the final tree adds HABITS.deathCost 8, benched as 5b) 
---

## Question

The designer (D-0993 items 6-7): balance the new goods' values and rebalance quests completely for the battle items; quests optional,
the Contracts Office and relic sales real roads, quests still the best. E-0370 left three faults: the auto-player packed 2 of 167
medium and hard quests (no T3 goods before about week 100), a squad's odds sat near 2% or 98% so items moved little (right pack +10-15
points), and hard opened at week 45 with early quest gold a third of main's. Targets (the artifact section 8; D-0986, D-0987): easy ~95%
empty; medium ~10 / 50 / 85 / 92%; hard ~10 / 30 / 70 / 85%; nightmare ~0 / 15 / 45 / 75%.

What would change our minds: if the cards' spread (squad against card) stays wider than what the right pack adds, no budget meets both
the empty and the packed targets; then the gap goes to the designer with the data (item size and card spread are design levers).

## Setup

Branch `code/balance-2026-11-18` from main 22e464b8a, worktree `/home/irvan/airaider-bal4`. All heavy steps under the shared heavy lock, `--jobs 2`.

- **Instruments (this folder):** `calib.ts` (the artifact's four columns on auto-played states: every Arsenal unlock and every item good
  stocked; empty = the auto-player's squad with nothing; wrong = each merc a general item that answers nothing (Whetstone, Padded jack,
  Bandages, Healing draught); right = the auto-player's pack for that squad, price gate off; matched = the best squad of the roster's top
  five fighters, each with its own pack); `b50.ts` (each card's break-even enemy budget, log of the multiplier at which the squad wins half
  its runs, empty / wrong / right / plain = every mod's mechanic off with its threat kept; `FIT=1` fits `modThreat` by backfitting with the
  state and difficulty taken out); `probe.ts` (one card, every item on every merc); `board.ts` (a save's board as the auto-player reads it);
  `bench.sh`, `sum.sh`, `confirm.sh`, `after.sh`, `final.sh`, `golden-first.ts`.
- **Tuning states:** seeds 1-2 at weeks 30, 60, 100 auto-played on main (scratchpad `bal4/`). **Held-out states:** seeds 3-4 at weeks 30, 60,
  100 auto-played on the final tree.
- **Benches:** six quick rounds (`bench --quick`: seeds 1-2 x 60, seed 1 x 120) against `--baseline 22e464b8a` (main, `raw/base.txt`);
  confirm on held-out seeds 3-6 x 120 (this tree and main), seed 3 x 240 (both), the requests profile seeds 3-4 x 120, and the pre-Inventory
  commit 11126e2b4's seed 1 x 120 for the seed-1 question. Raw reports and dumps in `raw/` (gitignored).

## Result

**1. Why items moved little (b50.ts, tuning states, main's numbers).** Log break-even budget, sd across cards, and each pack's mean lift:

| | empty mean / sd | wrong lift | right lift | plain (every mod answered) lift |
|---|---|---|---|---|
| medium | +0.14 / 0.21 | +0.12 | +0.15 | +0.08 |
| hard | -0.13 / 0.37 | +0.09 | +0.14 | +0.18 |

Per mod on hard: Single target -0.44, Swarm +0.21 (far from even threat). The coatings removed a mod only on the foes their carrier hit, and
the greedy pack search left two-answer packs unfound (a lone item on a 2% card moves nothing; at saturation its per-item gate dropped the
right item for a general one).

**2. After the engine numbers (D-0998), same states:** the right pack lifts +0.24 medium / +0.33 hard (wrong +0.12 / +0.08), per-mod
coefficients within ±0.08 after the refit, the spread for one squad sd 0.27 / 0.34 overall and 0.20 within a state (squad composition
against the card, family, foe count). Doubling every item's effect lifted only +0.32 / +0.42. So no budget gives both an empty ~10% and a
right ~85%; the build sizes the budgets for the packed odds (BT-014).

**3. Calibration at three budget sets (calib.ts with `--matched`, tuning states; empty / wrong / right / matched):**

| enemy budget medium / hard / nightmare | medium | hard | nightmare |
|---|---|---|---|
| 3.1 / 3.0 / 2.7 | 59 / 70 / 80 / 87 | 43 / 53 / 76 / 86 | 8 / 33 / 59 / 70 |
| 3.6 / 3.4 / 3.0 | 39 / 54 / 66 / 72 | 20 / 38 / 57 / 62 | 3 / 20 / 44 / 61 |
| 4.2 / 3.2 / 3.0 | 20 / 29 / 39 / 52 | 29 / 45 / 63 / 74 | 3 / 20 / 44 / 61 |
| targets | 10 / 50 / 85 / 92 | 10 / 30 / 70 / 85 | 0 / 15 / 45 / 75 |

**4. Quick-bench rounds (seeds 1-2 x 60 / seed 1 x 120; quest gold a week; rungs; packed share of medium + hard takes):**

| round | change | quest gold | rungs | packed |
|---|---|---|---|---|
| main | - | 298, 447 / 662 | 17, 20 / 26 | 0 of 149 |
| r1 | pack search, coatings, mods, Market goods, BT-008, medium 3.8 | 124, 131 / 218 | 18, 14 / 25 | 0 of 13 |
| r2 | stall bundles of 2, medium 3.3, share 0.08 | 133, 160 / 434 | 18, 15 / 25 | 12 of 57 |
| r3 | easy pay 3.2, medium 3.0, office x2/x3, buy ahead of saving | 384, 176 / 895 | 20, 16 / 25 | 25 of 112 |
| r4 | injuryCost 0.4, world clamp -1, easy foes 1.7 | 371, 326 / 949 | 16, 15 / 28 | 37 of 141 |
| r5 | medium 3.5, hard 3.4, nightmare 3.0 | 264, 228 / 646 | 19, 19 / 25 | 51 of 89 |
| r6 | medium 3.3, hard 3.3, nightmare 2.9 | 228, 385 / 636 | 19, 17 / 27 | 40 of 110 |

Final: medium 3.4, hard 3.3, nightmare 2.9 (between r5 and r6).

**4b. The final numbers on HELD-OUT states (seeds 3-4 at weeks 30, 60, 100, played on the final tree; calib.ts `--matched`, 6 boards a state):**

| | empty | wrong | right | right + matched | target |
|---|---|---|---|---|---|
| easy (bench, shown) | 96% | - | - | - | ~95% |
| medium (n 36) | 39% | 54% | 68% | 74% | 10 / 50 / 85 / 92% |
| hard (n 36) | 35% | 41% | 64% | 75% | 10 / 30 / 70 / 85% |
| nightmare (n 36) | 10% | 10% | 59% | 65% | 0 / 15 / 45 / 75% |

The order and most of the swing are there (right - empty: +29 / +29 / +49 points, against the targets' +75 / +60 / +45); the empty column sits
25-30 points high on medium and hard because the cards' spread for one squad is wider than the pack's lift (part 2).

**5. Held-out confirm, seeds 3-6 x 120 (this tree before the death-aware choice / main; the final tree's run is 5b):**

| | this tree | main |
|---|---|---|
| rungs at 120 by seed | 31, 29, 21, 30 | 27, 28, 30, 28 |
| quest gold a week, wk 1-30 / 31-60 / 61-90 / 91-120 | 146 / 579 / 950 / 1,697 | 108 / 440 / 1,053 / 1,551 |
| Contracts Office a week (same bands) | 5 / 12 / 11 / 20 | 5 / 9 / 22 / 33 |
| other (relic and captive sales, events) a week | 0 / 0 / 0.4 / 0.7 | 0 / 2 / 0.8 / 0.2 |
| medium taken: packed nothing / packed (won) | 89 (92%) / 17 (82%) | 148 (87%) / 2 |
| hard taken: packed nothing / packed (won) | 107 (93%) / 61 (84%) | 160 (95%) / 1 |
| nightmare taken: nothing / packed | 3 / 7 (71%) | 8 / 3 |
| board odds shown wk 41-80, medium / hard (empty) | 64 (57) / 57 (49) | 78 (78) / 80 (80) |
| board odds shown wk 81-120, medium / hard / nightmare (empty) | 75 (58) / 72 (56) / 34 (17) | 84 / 74 / 48 |
| Hard quests bought (week by seed) | 10, 43, 35, 66 | 76, 51, 42, 59 |
| deaths by seed | 4, 0, 5, 0 | 0, 0, 0, 0 |
| consumables won by seed | 38, 25, 28, 32 | 20, 37, 44, 24 |
| pass lines failing | gap<4 in 80% of weeks; gold wall deeper than 3 wk (4/10/29/33%) | the same two (40/23/40/13%) |

**5b. The final tree (HABITS.deathCost 0 -> 8: the held-out run above lost 9 mercs and one game 2 of its 3 starters), seeds 3-6 x 120:**
rungs 31, 28, 33, 26 (median 29.5; main 28); quest gold 146 / 557 / 1,108 / 1,625 a week by band (main 108 / 440 / 1,053 / 1,551); the office
5 / 11 / 11 / 23; other 0 / 0 / 0.5 / 0; medium taken 124 (30 packed, won 90%; 94 empty, won 91%), hard 155 (53 packed, won 85%; 102 empty,
won 92%), nightmare 13 (8 packed, all won); board odds shown wk 41-80 medium 66% (57 empty), hard 62% (53); wk 81-120 medium 83% (64),
hard 74% (54), nightmare 33%; Hard quests weeks 10, 43, 35, 66, Nightmare 97, 99, 84, 119; deaths 0, 0, 3, 0 (0.6 per 100 weeks; main 0);
starting roster alive 3 of 3 on every seed; pass lines: every one but gap<4 in 80% of weeks and the gold wall's depth (7 / 9 / 15 / 34%),
the two main fails too.

**6. Seed 3 x 240 (this tree before the death-aware choice):** 43 rungs; quest gold 206 / 746 / 978 / 2,254 / 2,769 / 3,792 / 3,646 / 3,797 a week by 30-week band,
the office 4 / 9 / 28 / 8 / 51 / 62 / 72 / 101, other 0; hard taken 98 (41 packed), nightmare 52 (34 packed); board odds after week 120
medium 71% (58 empty), hard 68% (54), nightmare 51% (30); every pass line but Morale-walled 10-40% (9%); deaths 7, starting roster alive 1 of 3,
dismissals 21. Main's seed 3 x 240: 43 rungs too; quest gold 121 / 229 / 288 / 587 / 1,248 / 1,943 / 2,888 / 3,383 a week by band (the
branch's is two to four times that from week 31 to 120 and about level late), the office 11 / 5 / 7 / 6 / 7 / 12 / 112 / 102; deaths 0,
starters 3 of 3, Morale-walled 14%. The death-aware choice came after this run and was confirmed on 5b only (no 240-week rerun).

**7. Requests profile (warRoom 0, office 1.25), seeds 3-4 x 120:** rungs 30, 29; the office 17.3 gold a week (supply 11, relic 1, captive 18,
loan 0 taken), quest gold 154 / 598 / 1,200 / 2,085 a week by band: the auto-player still quests and loans no merc (it loans only a hand no Job
wants), so the office stays 1-3% of gold whatever the profile.

**8. Seed 1's lost rungs (the Inventory, E-0369).** Pre-Inventory 11126e2b4 seed 1 x 120: 35 rungs, 7 -> 17 rungs in weeks 20-30 with the
manpower limit ahead (14.8 at week 30); after (main 22e464b8a and this tree): 8-11 rungs at week 30, the limit reached at 11-13 rungs by
week 40 (13/13.2), then 17 rungs from week 50 to 70 at the limit with 2-4k gold idle. The ladder's early gold and goods rungs paid for the
Prestige buildings that carried the burst; without them the company reaches the manpower limit first, and the limit grows only 0.4 a rung,
so no Prestige hand can be added: a Prestige/manpower lock. Held-out seeds 3-6 do not fall in (median 29.5 rungs against main's 28).

**9. Suite and golden:** the WP golden's first difference is week 1's "done" snapshot on all six seeds (the easy quest's pay, 2.5 -> 3.2; none stuck), re-based; the full suite 976 tests: 975 passed, then the one rounding failure (a typed hit shown to a tenth) fixed and its file rerun green.

## Verdict

Battle items now matter in play: the stall sells their goods in pack-sized bundles, the auto-player packs whole packs and picks its squad
for them, and a third of hard quests and a quarter of medium ones go out packed (main: about 1%); the right pack lifts a card 25-50 points
over empty on held-out states, ordered as the targets ask (empty < wrong < right < matched), and quest gold is above main's to week 60 and
level after. The targets' empty ~10% is not met (39 / 35% medium / hard): the cards' spread for one squad is wider than the pack's lift
with D-0983's item sizes, so it goes to the designer (BT-014). The Contracts Office and relic sales stay small (1-3% and about 0% of gold):
the deals pay more now, but the auto-player loans no merc, so the bench cannot show the office as a road. BT-008's sinks ramp. Decisions:
D-0998, D-0999.

## Next

- The designer: BT-014 (bigger items, less card variety, or empty near a third); whether the office should be a road the auto-player plays
  (a loan habit that weighs a loan's fee against the merc's home work), the next balancer's item.
- A 240-week rerun of the final tree, and a look at the bench's speed: the whole-pack search makes a 240-week seed take about 37 minutes.
