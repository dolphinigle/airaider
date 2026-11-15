---
id: E-0270
title: The Inn's Wanted notice: the odds penalty by table and bench
date: 2026-11-15
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: How many points of work lower should the Inn read its star odds while its Wanted notice names a skill (D-0669), so naming a skill is a real trade (a clearly lower star than the open table at the same work) yet worth it to a base missing a skill?
verdict: 2 rows, set from the odds table alone and unbenched (the designer: one bench at the end); it lowers the Inn's shown quality star 0.38-0.46 at work 3-5 and about 0.25 at 6-8, but the recruit itself only 0.05-0.12 of a peak star for a 1½★-minimum skill, and naming Doctor or Alchemy (2★ / 3★ minimum) makes the recruit better than the open table: put to the designer
decisions: [D-0690]       # decisions it led to or proposed, e.g. [D-0005]
commit: code/inn-skill
---

## Question

D-0669 (the designer, 2026-11-15: "inn should have an upgrade at tier1 for allowing you to find recruits with a specific skill, but making the table chance worse"): the Inn's tier-1 Wanted notice names a skill every recruit comes with, and the Inn's odds row is read `P.quest.innSeekRows` points of work lower (never below the first row). The brief's target: a clearly lower mean star than the open table at the same work, roughly a third to a half of a star at mid work, yet worth naming when the base lacks a skill. A result that changes our minds: the penalty moving the recruit by much less (or more) than the shown quality star.

## Setup

Worktree `code/inn-skill` (from main d04594108), AI off, from `v5/`:

- `odds.ts`: the Inn's odds rows and mean quality star (`starRow`, `rowMeanStar`, no rng) at work 1-10 for penalties 0-3 rows. Output `raw/odds.txt`.
- `recruits.ts [rows] [N]`: N recruits (seeds 1..N) dealt by one Inn at each work (`innTicket`, then met with `newMerc`), open and with Doctor, Cooking, Melee or Alchemy named: the mean peak skill star (`unitStar`, the unit's star readout), the named skill's mean star, the unit's worth (`unitWorth`: all its starred skills in R(1★)s) and how often an open recruit holds the skill anyway. Run at 2 rows, N 300: `raw/recruits-2.txt`.
- `round.sh <label>` under the heavy lock: the bench `--seeds 6 --weeks 120 --jobs 3` of this build (the auto-player buys and uses the notice), the same bench of main as the baseline (`--baseline main`, no notice), and `use.ts` seeds 1-3 x 120 (when the auto-player buys it, which skills it names for how many weeks, the Inn's tickets dealt open and while looking).

## Result

### The odds table (2 rows chosen)

Mean quality star of the Inn's row (the Inn's shown "recruit ★ on average"), open and with the penalty:

| work | mean ★ open | −1 row | −2 rows | −3 rows |
|---|---|---|---|---|
| 1 | 1.30 | 1.30 (−0.00) | 1.30 (−0.00) | 1.30 (−0.00) |
| 2 | 1.46 | 1.30 (−0.16) | 1.30 (−0.16) | 1.30 (−0.16) |
| 3 | 1.67 | 1.46 (−0.22) | 1.30 (−0.38) | 1.30 (−0.38) |
| 4 | 1.92 | 1.67 (−0.25) | 1.46 (−0.46) | 1.30 (−0.62) |
| 5 | 2.03 | 1.92 (−0.10) | 1.67 (−0.35) | 1.46 (−0.57) |
| 6 | 2.14 | 2.03 (−0.11) | 1.92 (−0.22) | 1.67 (−0.47) |
| 7 | 2.27 | 2.14 (−0.13) | 2.03 (−0.25) | 1.92 (−0.35) |
| 8 | 2.40 | 2.27 (−0.13) | 2.14 (−0.26) | 2.03 (−0.38) |
| 9 | 2.45 | 2.40 (−0.05) | 2.27 (−0.18) | 2.14 (−0.31) |
| 10 | 2.50 | 2.45 (−0.05) | 2.40 (−0.10) | 2.27 (−0.23) |

The rows at work 1, 4 and 8, open and looking (2 rows):

- work 1, open and looking alike (the first row is the floor): 1★ 54.9% · 1½★ 33% · 2★ 10% · 2½★ 2% · 3★ 0.1%
- work 4, open: 1½★ 42% · 2★ 36% · 2½★ 18.8% · 3★ 2% · 3½★ 1% · 4★ 0.2%
- work 4, looking: 1★ 36.6% · 1½★ 41% · 2★ 17% · 2½★ 5% · 3★ 0.3% · 3½★ 0.1%
- work 8, open: 2★ 41% · 2½★ 45.5% · 3★ 7.5% · 3½★ 4% · 4★ 2%
- work 8, looking: 1½★ 21% · 2★ 42% · 2½★ 29% · 3★ 5% · 3½★ 2% · 4★ 1%

### What the recruit is worth (2 rows, 300 recruits a cell)

| work | open: peak ★, worth | Doctor named: peak ★ (Doctor's ★), worth | Cooking named | Melee named | Alchemy named | open recruit holds Doctor / Cooking / Melee / Alchemy |
|---|---|---|---|---|---|---|
| 1 | 2.40, 1.64 | 2.59 (2.37), 1.83 | 2.41 (1.88), 1.66 | 2.38 (1.86), 1.63 | 3.37 (3.34), 2.45 | 12% / 27% / 19% / 6% |
| 3 | 2.46, 1.70 | 2.59 (2.37), 1.83 | 2.41 (1.88), 1.66 | 2.38 (1.86), 1.63 | 3.37 (3.34), 2.45 | 10% / 23% / 21% / 7% |
| 4 | 2.53, 1.76 | 2.60 (2.37), 1.84 | 2.43 (1.88), 1.67 | 2.40 (1.87), 1.65 | 3.37 (3.34), 2.47 | 12% / 21% / 18% / 7% |
| 5 | 2.55, 1.78 | 2.64 (2.38), 1.88 | 2.46 (1.91), 1.72 | 2.43 (1.89), 1.68 | 3.40 (3.36), 2.55 | 12% / 21% / 16% / 6% |
| 6 | 2.56, 1.80 | 2.68 (2.36), 1.93 | 2.54 (1.88), 1.79 | 2.49 (1.88), 1.73 | 3.40 (3.34), 2.59 | 12% / 21% / 17% / 6% |
| 8 | 2.63, 1.87 | 2.70 (2.34), 1.97 | 2.56 (1.85), 1.82 | 2.51 (1.87), 1.76 | 3.38 (3.32), 2.60 | 11% / 21% / 18% / 6% |
| 10 | 2.63, 1.88 | 2.75 (2.35), 2.02 | 2.62 (1.85), 1.87 | 2.56 (1.88), 1.81 | 3.39 (3.31), 2.65 | 12% / 19% / 18% / 6% |

(work 2 reads as work 1 for every named skill; full table in `raw/recruits-2.txt`.)

Reads:
- **The Inn's row moves the recruit itself very little.** Open, the peak skill star climbs only 2.40 → 2.63 from work 1 to work 10 (worth 1.64 → 1.88): the row sets the ticket's lean budget (how many facts it promises), but the recruit's free skill rolls give most of its stars at any row. So a penalty in rows, of any size, costs the recruit at most what the whole table adds (about a quarter of a star).
- **A 1½★-minimum skill named (Cooking, Melee) is the trade the designer asked for, but small:** about 0.05-0.12 of a peak star and 0.05-0.1 worth under the open table at work 3-8, for a certain skill an open recruit holds only 16-27% of the time.
- **A higher-minimum skill named is a gain, not a price:** Doctor (2★ minimum, D-0298) gives a better recruit than the open table at every work (peak 2.6-2.75 against 2.4-2.63), and Alchemy (3★ minimum) a much better one (3.4, worth 2.45-2.65 against 1.64-1.88), because the guarantee is the skill's minimum star and that star is the unit's peak. Put to the designer.

### Bench: stopped, the number is unbenched

The designer changed the check level mid-run (via the coordinator, verbatim: "if we're going to balance several things its better to just bench one at the end"), so the round was stopped and **`P.quest.innSeekRows` = 2 is set from the tables above alone**; the one balance pass at the end decides it (D-0645). What had finished, kept as a note: this build's bench, 6 seeds x 120 (`raw/r2-b120.txt`; the baseline of main and `use.ts` never ran, so there is no without-column and no count of the weeks the auto-player named a skill). Every pass line but one held (goal short of gold over 60% of wk 13-120: NO, 55-73%, a line other benches also miss); won 98 / 95 / 89%, hard's shown odds wk 41-80 47.2%, rungs 27 by 60 and 39 by 120; peak skill star at hire mean 2.7★ (162 hired), 3★+ 44%. The Inn dealt only 4-28 recruits a seed over 120 weeks (quests 74-105), so in auto-play the Inn's odds, with or without the notice, barely touch the roster.

## Verdict

2 rows, a first value from the odds table, unbenched. On the Inn's shown quality star it is the trade asked for (0.38-0.46 lower at work 3-5, about 0.25 at 6-8; nothing at work 1-2, where the floor is the first row). On the recruit itself it is small or a gain: the Inn's row moves a recruit little at any work (open peak star 2.40 at work 1, 2.63 at work 10), so naming a 1½★-minimum skill costs 0.05-0.12 of a peak star, and naming a skill whose minimum is 2★ (Doctor, Magic, Spirit, Leadership ...) or 3★ (Alchemy) makes the recruit better than the open table, because the guarantee is that minimum star. For the designer: whether the price should bite on something the recruit carries (not the row), and whether the high-minimum skills should be nameable. A bench belongs in the one pass at the end.
