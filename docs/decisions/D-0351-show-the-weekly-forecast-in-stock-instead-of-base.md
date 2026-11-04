---
id: D-0351
title: Show the weekly forecast in Stock instead of Base
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: [D-0350]
superseded-by:
evidence: [E-0067]
sources: []
---

## Context

Designer corrections, verbatim:

> should be in the stock menu instead

> as in the stock menu already have made / wk etc right, why is it not showing the forecast there

## Decision

Use Stock’s existing Made / wk and Used / wk columns for this week’s forecast from current assignments. Add Net and After columns to that same goods table. Show expected held Prestige change and wages/gold alongside it. Remove the separate Base forecast panel. GUI and CLI match.

## Consequences

Retain D-0350’s shared simulation and accuracy principles. Existing columns previously displayed last week’s flows; label their new forecast meaning clearly. Relics and Gear keep their existing views. The ordinary End week warning remains.
