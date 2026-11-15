---
id: D-0786
title: The week-at-the-base strip shows more cards and more kinds
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0783 put a strip of animated scene cards on the report, one card per kind of week (quest, work, serve, heal, train, leisure, loan), four cards on the designer's week. The designer, 2026-11-16, playtesting, verbatim: "the cute cards work, very cute! need more."

## Decision

The strip shows more. The reading of "more" is Claude's (both of these; the designer may narrow it):

- **More cards.** A kind may show several units, not one: the strip fills up to about two rows (one cap, a number in the screen's file). Every kind that happened keeps at least one card; the room left is dealt among the units not yet shown, by the seed and the week, so the faces still change. A unit is on one card at most.
- **More kinds**, each only where the report or the state says the fact truly: leveled up or can level up, a skill that went up this week, joined this week, came back from the quest newly hurt (if this week's injury can be read; else stays out), a thrall at work. The builder adds a kind only when its fact is readable without an engine change, and reports the ones it could not.

Still web UI only, every caption a written true fact, no engine rule.

## Consequences

- With a large company the strip is two rows tall above the work tiles; if it crowds the report the cap is the number to lower.
