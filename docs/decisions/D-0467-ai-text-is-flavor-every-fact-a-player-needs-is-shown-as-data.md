---
id: D-0467
title: AI text is flavor: every fact a player needs is shown as data beside it, never inferred from prose
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes:
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Raised while reworking tickets (D-0466): a ticket's text is written by the AI, and the player used to have to read what a ticket promised out of it.

## Decision

Designer, verbatim (2026-11-08):

> yea dont have to read facts out of prose is very good. the leans should have a "strength" too eg "guarnteed" "probably" etc. the text becomes flavor text. as a principle (write it down), players dislike having to INFER from ai text, its verya nnoying. AI text should be the FLAVOR that accompanies it.

The principle (Claude's wording of the ruling): anything a player must know to decide (what a ticket leans toward and how strongly, what a quest asks, what an item does, what a number means) is shown as data by the engine: chips, labels, numbers. The AI text is flavor that accompanies the data; it never carries a fact the data lacks, and a player never has to read prose to learn a rule or an odds. The engine writes the facts first and gives them to the AI as given; the text may name them but is checked only for not contradicting them. Where a screen shows only prose today, add the data (a screen without it is a defect to fix, not a design).

## Consequences

- Applies to every AI call (ui-ai.md): tickets (D-0466), quest dialogue, recruit reveals, events. New features start from the data and add flavor second.
- Existing screens are audited against it by the balancer/UI pass (an open item in ui-ai.md).
