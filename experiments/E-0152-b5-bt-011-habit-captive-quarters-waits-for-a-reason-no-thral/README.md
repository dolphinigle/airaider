---
id: E-0152
title: B5 BT-011 habit: Captive Quarters waits for a reason (no thrall cells before the pens can fill them)
date: 2026-11-09
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: The one question this answers, ending in a question mark?
verdict: "Rejected: with no Captive Quarters while the rooms are full the normal player pays fewer rungs by week 40 (137 against 150 over seeds 1-8) and ties the ignoring player (ratio 1.0 on every band to rung 20); the early Quarters pay. On the B5 build the old habit already has the ignoring player later on rungs 6-20 (1.07, 1.13, 1.15) on the tuning seeds."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 986bf8aa
---

## Question

BT-011 failed on held-out seeds (E-0147): the ignoring player was earlier on rungs 6-10 (ratio 0.88) and ahead at week 120 on seed 104. In the openings (E-0151 raw) the normal player makes "build Captive Quarters" its goal as early as week 5 (`researchScore`: 75 while the rooms are full and 6+ mercs), though its cells hold only thralls, which come from the pens it opens. A habit that skips that would speed the normal player's early rungs. Question: with Captive Quarters wanted only for its tier-2 reason (`quartersForRooms` false), is the normal player earlier on rungs 6-20 against the ignoring player, at no rung cost? What would change my mind: fewer rungs by week 40 than the old habit.

## Setup

986bf8aa plus a `HABITS.quartersForRooms` switch on the 75 branch (reverted after). Seeds 1-8 x 40, normal with the switch on and off, ignore once (`--ignore` builds no Captives building either way); `ratio.mjs` (E-0143).

## Result

| normal arm | ignore/normal week ratio, rungs 1-5 / 6-10 / 11-15 / 16-20 | ignore earlier on (6-10) | rungs at week 40 normal/ignore by seed | normal sum |
|---|---|---|---|---|
| old habit (Quarters at 75) | 1.0 / 1.07 / 1.13 / 1.15 | 10 of 40 | 20/16 16/13 13/12 15/14 23/17 18/17 23/16 22/13 | 150 |
| no Quarters for rooms | 1.0 / 1.0 / 1.0 / 1.0 | 5 of 40 | 17/16 16/13 16/12 18/14 16/17 19/17 16/16 19/13 | 137 |

Ignore sum 118.

## Verdict

The early Captive Quarters is a good buy (thralls come within weeks once the pens follow), not the reason the ignoring player leads; rejected and reverted. On the B5 build the tuning seeds pass BT-011's bound to rung 20; the held-out lead at rungs 6-10 stays the bound's designer question (tie or lead allowed before rung 20?).

## Next

Optional. The follow-up it suggests.
