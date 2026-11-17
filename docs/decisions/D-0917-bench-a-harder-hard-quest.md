---
id: D-0917
title: Bench a harder hard quest (its shown odds sit above the window)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0362]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0362: hard quests' shown odds in weeks 41-80 read 63-70% against the 50-62% window, with deaths at about 0.6 per 100 weeks. 2.85 against 2.8 moved them within noise. The designer, 2026-11-17, verbatim:

> (3) test a harder settings.

## Decision

The balancer benches hard's enemy budget above 2.8 (3.0 first, more if the odds stay above the window) on 6 x 120. It keeps the value that brings hard's shown odds into the window without raising deaths past what a competent player accepts.

## Consequences

- E-0363 reports hard's odds and deaths for each setting tried.
