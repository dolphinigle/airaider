---
id: D-0892
title: Meat from the Hunter's Lodge is very ineffective: a third of the yield
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Meat comes from the Pasture (fed vegetables or grain, about 2 WP a unit with the feed) and the Hunter's Lodge (gathered, 1 WP a unit); D-0891 made it tier 3. The designer, 2026-11-17, verbatim:

> meat from hunter lodge should be very ineffective

## Decision

A Hunter's Lodge meat tile yields **a third** of a normal tile (Claude's number, the balancer's to move): about 3 WP of work a unit against the Pasture's about 2 with its feed. The engine has no per-building yield today (a tile's yield follows the good, `tileYield`); the build adds one number per building and good, `P.base.tile.sourceYield` (`"Hunter's Lodge:meat": 0.33`).

## Consequences

- The Pasture is the meat building; the Lodge's meat is a fallback for a company with no Pasture (winter halts both).
- Meat's value (D-0800, the cheapest way to make it) becomes the Pasture's, about 2 WP, and the prices that read it rise with it.
- Lodge hides are unchanged.
- Built with the goods build.
