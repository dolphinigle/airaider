---
id: D-NNNN
title: The decision, as a short statement
status: proposed          # proposed | accepted | rejected | superseded
date: YYYY-MM-DD          # the day it got its current status
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: []                # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

What forced the choice: the problem, and the facts or results that matter. A few sentences.

## Decision

What we do, stated plainly enough to build from. Quote the designer's words when it is their ruling.

## Consequences

What changes because of it: what becomes easier or harder, which design/ pages it touches, what it rules out.

## Options considered

Optional. The alternatives, and why they lost.
