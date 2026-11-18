---
id: E-0373
title: Charms build quick bench: charms made, the Shrine at tier 3, blessings, Talismans
date: 2026-11-18
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With charms built (D-1009), does the auto-player make charms, build the Shrine at tier 3, toggle Talismans and pack the Spirit blessings, and does the economy hold against main in a quick bench?
verdict: No stall against main; the blessings now unlock (weeks 79, 75) and are packed (24 times on seed 1), but on Market charms: the auto-player never builds the Shrine in 120 weeks, never makes charms and never buys Talismans (for the balancer)
decisions: [D-1010]
commit: b657031a2
---

## Question

D-1009 adds charms (tier 3, Shrine, woodenware + herbs), moves the Shrine to tier 3 with three toggles, gives the Museum Talismans
(charms) in place of Preserving and the Pasture's Salt Lick tier 3, and puts the four Spirit blessings on charms (E-0372: the blessings
never unlocked because nothing made belts and clasps). The builder's check level for a rule and economy change is one quick bench: it
should show no stall against main and say whether charms are made at all. No numbers are tuned here (the balance pass D-1007 does);
a charm that is never made, a Shrine never built or blessings never packed go to the balancer as findings.

## Setup

`code/charms` at b657031a2 (D-1009, D-1010), from v5: `npm run -s cli -- bench --seeds 2 --weeks 120 --jobs 2` and the same with
`--baseline b17fba6a2` (main before charms; its v5 tree is main's at ae179dd4b), both under the heavy lock, dumps in `raw/`. The bench
does not count one good or item, so `probe.ts` (this folder) plays the same auto-player games (seeds 1, 2, 120 weeks, the bench's
default profile) and reports charms made, the Shrine's, Museum's and Arsenal's build weeks, the Shrine, Museum and Pasture toggle
nodes bought and on, and every blessing packed (`raw/probe-1.txt`, `raw/probe-2.txt`).

## Result

Quick bench, seeds 1-2 x 120 weeks, this tree / main b17fba6a2:

| | charms | main |
|---|---|---|
| rungs at 120 | 26, 32 | 29, 31 |
| no-progress weeks · longest stall | 1, 0 · 1 | 1, 0 · 1 |
| gap<4wk | 77%, 85% | 77%, 87% |
| quest gold a week, wk 1-30 / 31-60 / 61-90 / 91-120 | 169 / 463 / 1,098 / 1,314 | 169 / 437 / 930 / 1,552 |
| taken easy / medium / hard; won | 57 / 128 / 55; 100 / 94 / 91% | 60 / 138 / 42; 100 / 95 / 98% |
| hard: packed some · right items (2+) | 20 · 1 | 11 · 0 |
| Hard quests bought (weeks) | 76, 62 | 87, 73 |
| deaths a run · starters alive | 1 · 5/6 | 0.5 · 5/6 |
| s per 120 weeks a seed | 316, 513 | 521, 766 |

The probe (the same games):

| seed | Shrine built | charms made | charms held at 120 | Museum built | Talismans bought / on | Shrine toggles, Salt Lick | Blessings unlocked | blessings packed |
|---|---|---|---|---|---|---|---|---|
| 1 | never | 0 | 6.9 | wk 47 | never | never | wk 79 | Withering rite 9, Purifying incense 15 |
| 2 | never | 0 | 10.1 | wk 9 | never | never | wk 75 | none |

The golden's first change (seed 1 week 23 done) is the Alchemy Lab making salve where it made soap: the Museum no longer wants soap.

## Verdict

The build holds: no stall against main, the same pass lines, rungs within a few either way (26 / 32 against 29 / 31), and the
blessings, which E-0372 found never unlocked, now unlock and are packed (seed 1: 24 packs, one hard win with two right items, main
none). But no charm is made at home: the auto-player never builds the Shrine in 120 weeks on either seed, so the blessings run on
charms bought at the Market (E-0371: it stocks an unlocked item's goods), and the Museum's Talismans, the Shrine's three toggles and
the Pasture's Salt Lick are never bought. Nothing is tuned here: for the balance pass (D-1007), the Shrine's reach (research under
the Kitchen, a Spirit Priest, the tier-3 price) and whether the auto-player should want it for charms; charms carry no tile skill
gate (D-1010).

## Next

The balancer (D-1007) takes charms with its other goods: the Shrine built and charms made in a 120-week run, Talismans toggled.
