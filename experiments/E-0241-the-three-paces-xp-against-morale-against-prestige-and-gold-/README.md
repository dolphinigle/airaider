---
id: E-0241
title: The three paces (XP against Morale against Prestige) and gold pressure after D-0644
date: 2026-11-15
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: In the auto-player's games (a sensible player's proxy), how often is a merc with a full XP bar held by Morale, for how long, and against which level; do XP, Morale and Prestige grow together; and which few numbers fit the three paces and bring gold pressure back after D-0644, with E-0220's lines held?
verdict:
decisions: [D-0645]
commit: code/balance-pace
---

## Question

The designer's playtest notes, 2026-11-15, verbatim: "balancer should in particular note the speed of xp vs morale vs prestige gain" / "in my playthrough for example many merc want to level but morale was the main gate meaning xp gain was too high. although unsure if its because im not playing well" / "btw dont LOCK any of these decisions. balancer should still have the final say for these." (D-0645) / "after you fix all these do a balancing pass. ill be away for a few hours."

1. **Is XP too fast against Morale for a sensible player?** Measured on main as it is (5b27b6558): the share of mercs with a full XP bar held by Morale each week (and those frozen: earned level above support), how many weeks a held merc stays held, which level the held wait for, by week band 1-20, 21-40, 41-80, 81-120; the mercs' mean and top level, the level their Morale supports, levels gained a merc a week, XP a week against the bar; Prestige rungs paid and Prestige held and in use. If the auto-player is held often, XP outruns Morale (a pace fault); if rarely, what it does for Morale that a new player may miss is play advice.
2. **Target:** a merc with a full bar usually levels within a week or two in a sensibly run base; being held is an occasional pressure, not the normal state. Prestige is the ladder the other two are compared with (rungs 25-30 by week 60, 37-40 by 120), kept there.
3. **Gold pressure after D-0644** (E-0240 r4: gold 2,790 at week 120, quest gold about 15% up; pass lines "goal short of gold" and "no pile over 10 weeks" fail on one seed each); E-0230's late Morale (median 36-41 at week 120 against 49) and herbs out (42 seed-weeks against 5).
4. **Hold E-0220's lines:** won easy / medium / hard 97-100 / 90-96 / 85-93%, hard's shown odds 50-62% (bench weeks 41-80), fights 10-18 / 16-26 s, the first rung week 2-3. Deaths are reported only (open with the designer; `P.roster.maxInjuries` not touched).

Numbers only (the PROTOTYPE banner): one number over a rule, no new rule; a habit in the auto-player that a sensible player would not have is fixed in `policy.ts`.

## Setup

Worktree `code/balance-pace` (from main `5b27b6558`), AI off, every run under the machine's heavy lock. Scripts in this folder, run from `v5/`:

- `games.ts` (E-0220's, through E-0240): real auto-played games (won by difficulty, the shown board odds, fight seconds, deaths); added here: one `pace` row at each week's end (rungs paid, Prestige held and in use, gold, and per merc its level, a full bar, held (full and Morale short of the next level's need), frozen (level above what Morale supports), Morale, the next level's need, the support level, a fighter or not, XP gained that week, the bar's size).
- `paces.mjs`: the three paces by week band from `games.ts` dumps; held runs (consecutive week-ends a merc ends held), the level waited for.
- `round.sh <label> <g60|g120|quick|b120|all> [--set k=v]`: E-0240's round (`games.ts` 12 x 60 and 6 x 120 in three processes each, `bench --quick`, `bench --seeds 6 --weeks 120 --jobs 3 --dump` with E-0219's `summarise.mjs`).
- Raw output in `raw/` (gitignored), `<label>-<what>`.

The auto-player is deterministic: seeds 1-6 x 60 are the first halves of the 6 x 120 games; the pace table reads seeds 1-6 x 120 (all bands) and seeds 1-12 x 60 (bands to 60).
