---
id: D-0502
title: The tiles and cards show a building's work as base x effectiveness with its parts, and say what a Prestige building's upgrades raise
status: accepted
date: 2026-11-10
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0162]
sources: []
---

## Context

D-0492 rule 6: each building shows its WP and, on hover, what feeds Base WP and what feeds Effectiveness. Both UIs already render `buildingKey(...).tip`, so one change feeds the GUI tiles and the text UI cards.

## Decision

`buildingKey` gains `base`, `effMult`, `raises` (Prestige only) and `parts`, all from `buildingWp`'s projected figure, and its tip adds (not for housing): "work 2.4 x 1.15", up to six part lines ("+1.2 Mira (Scribe work)", "+15% Tier steps (tier 2)", "x0.80 Prestige short (dimmed to 80%)"), and for a Prestige building "upgrades raise its base work|effectiveness". Plain game words, no jargon beyond "work" (the game's word for WP).

## Consequences

The tile chip's tip and the building card's line grow by a few lines. The golden check does not cover them (it holds the numbers); test/wp.test.ts checks the tip carries the figures.
