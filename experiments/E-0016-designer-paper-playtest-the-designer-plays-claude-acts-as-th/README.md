---
id: E-0016
title: "Designer paper playtest: the designer plays, Claude acts as the prototype"
date: 2026-10-24
status: running           # planned | running | done | abandoned
type: playtest            # sim | playtest | lab | judge | research
question: Is the v4 loop fun when the designer makes every choice (quest, squad, ranks, abilities, shop) and Claude resolves the rules from design/?
verdict:
decisions: []
commit: a40ea71
---

## Question

The step after E-0015: the designer plays, Claude acts as the prototype (NOW.md). Fun first; every rule gap is logged as a GAP with the working call used.

## Setup

Rules: `docs/design/` at a40ea71 (through D-0166). Rolls made up, kept near expected values. Numbers: E-0012 `sim/params.mjs` and `enemies.mjs table`; abilities: E-0007 `baseline.mjs`. The designer picks quest, squad, ranks, merc actions, each merc's ability and target, and the shop. Claude resolves foes and flips. Log: `play-log.md`.

Designer's opening ask (2026-10-24): "start by having a roster of two male melee mercs and one female healer merc" (so the starters are set to that, not rolled freely).
Then: "guarantee that one of the starting merc is 4 star (in real non v4 game, this will be the player avatar)" → D-0167; Rurik rerolled at 4★.
Then: "youre skeweing the stats to their roles way too much... be more realistic. repeat the game" → take 1 void; starters rolled honestly by `dice.mjs` (seed 533389152).

## Result

## Verdict
