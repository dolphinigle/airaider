---
id: D-0923
title: The budget spine is keyed by merc level, not by week
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0922]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0922 set one spine for every budget: "how much WP is expected to be produced each week by each merc at certain weeks/tiers". The Fable agent writing the budget guide was briefed with milestone weeks. The designer, 2026-11-17, verbatim:

> the table of expected WP shouldnt be at "week xxx", i think, rather, should be at merc level 1, 2, 3, ...

## Decision

This amends D-0922 point 1. The spine table gives the expected WP a merc of each level (1, 2, 3, ... to the cap) produces a week. Every budget hangs off a level row: consumption X per tier at the level that tier serves, effectiveness, quest rewards by quest level, and prices. A week-to-typical-level column may stay beside it, to read the bench by.

## Consequences

- The Fable agent's guide (in progress) is keyed by level.
