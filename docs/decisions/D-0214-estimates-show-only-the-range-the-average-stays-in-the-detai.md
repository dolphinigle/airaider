---
id: D-0214
title: "Estimates show only the range; the average stays in the details panel"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0212]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0212 put a range and an average on every estimate. On seeing it in play, the designer, 2026-10-25: "ok lets remove the avearge. 0-8 is good enough." · "or rather, dont include it in the DESC. you can stil include it in the DETAILS".

## Decision

Everything in D-0212 stands except where the average shows: **descriptions, battle buttons, tooltips, the hovered target's card, sheets and the CLI's choice and kit lines show only the range** ("dmg 0–8"); **the ability details panel (ⓘ, and the CLI's `info`) still shows the average** next to the range.

## Consequences

- The engine still computes the average (the details panel and the auto-player use it).
