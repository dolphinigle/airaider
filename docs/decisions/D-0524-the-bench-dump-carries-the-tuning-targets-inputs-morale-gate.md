---
id: D-0524
title: The bench dump carries the tuning targets' inputs (Morale gate, fighters walled, need-chain hands, hungry mercs, wages, gold, the goal, starters)
status: accepted
date: 2026-11-11
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0180]
sources: []
---

## Context

The tuning stage after the world level (the pressure design's steer, 2026-11-10: "the morale thing seems to be a balancing thing? same with goods needs?") tunes numbers to five targets by 30-week band: the Morale gate share, goods needs that bite (need chains hold a real share of the hands, nobody hungry after week 12), wages against quest pay, idle gold and the gold wanted, and balance.md's pass and survival lines. The bench printed some of these pooled (D-0512) but not by band, and `--dump` (D-0521) held only the board and the quest. The bench tooling is Claude's call.

## Decision

Bench tooling only (`v5/src/cli/bench.ts`); no auto-played week changes, so the WP golden is untouched.

1. Each week the bench also counts the **Job hands** (units standing in a Job slot, mercs and thralls) and the **need-chain hands** among them: hands in a building of the Gatherers, Workshops or Morale category (where goods are made or served to the mercs). Prestige, Captives and Quest-and-other buildings are not need chains. A ledger closure of the need goods' recipe inputs takes in almost every good, so the building category is the simple cut.
2. It counts the **hungry mercs**: mercs whose hunger or thirst ladder is above 0 at the week's end (short of Food or Drink this week).
3. It counts the **starters alive**: the starting mercs still in the roster.
4. `--dump` writes, per week, beside D-0521's fields: `at` (share at the Morale gate), `fw` (fighters Morale-walled), `h`, `nh` (hands, need-chain hands), `hu` (hungry mercs), `wg` (wages), `gold` (gold at the week's end), `gl` (the goal: 0 none, 1 met, 2 short not of gold, 3 short of gold), `st` (starters alive), `m` (mercs). An experiment's `summarize.mjs` reads them (E-0180's prints the targets table).

## Consequences

- The printed bench text is unchanged; the targets table lives in the experiment's summary script, so later tuning rounds run the same `run.sh <tag> "" "--set ..."` and compare.
- "Need-chain hands" counts a Work Yard's wood hands as need chain although wood also builds; it reads whether production and service hold the hands, not which use the goods went to.
