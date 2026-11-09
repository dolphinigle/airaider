---
id: D-0475
title: Drink is rationed from the stock on hand like Food (auto-player habit, D-0446 extended)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-09
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0132, E-0135]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0449 gave Drink the Food leave ladder, but the auto-player's Needs-access habit (`wantedAccess`, v5/src/cli/policy.ts) applied D-0446's stock-on-hand rationing to Food only. An empty Drink good stayed in every basket, so with `P.food.fedShare` 1 the whole roster was short and one merc left a week: 89 Drink leaves over seeds 1-8 x 120 and 158 over 3 x 240, whole veteran rosters gone (E-0132). A player habit, not a game number.

## Decision

The auto-player rations every leave need (`LEAVE_NEEDS`: Food and Drink) the same way: a good's supply is the stock on hand only (last week's making is not counted for a good the need consumes), keepers are the longest-short first (`hunger` for Food, `thirst` for Drink), and an empty good comes off every basket while another good of the need is in stock. For Drink a consumed good is any non-durable (Food keeps its FOOD_GOODS list).

## Consequences

E-0135 (seeds 1-8 x 120): Drink leaves 89 to 0, rungs median 40 to 41, starting roster alive 9/24 to 13/24, dismissals 17.1 to 12.4 a run; gold unchanged. It is B2's baseline. `P.food.fedShare` stays 1: a careful player who unticks the empty good is never short; whether a merc should drink whatever is in stock without that click stays open (E-0132's note) and needs no number now.
