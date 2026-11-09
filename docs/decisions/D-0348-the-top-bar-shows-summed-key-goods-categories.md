---
id: D-0348
title: The top bar shows summed key goods categories
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by: D-0484     # the implementation detail "always show Food" only (the Food ration row shows it; a Food goods group only while it holds a non-ration food); the rest stands
evidence: [E-0063]
sources: []
---

## Context

Designer: "the key stock categories (summed together) should be shown at top. eg. sum of food, sum of wokryard results, etc", then corrected "goods*".

## Decision

Show current stock totals by category in the top bar on every screen, in GUI and CLI. Group edible raw/prepared foods together. Group remaining goods by their first producer in the ledger (Work Yard, Farm, Mine, Workshop, etc.), with elemental essences together. Each good belongs to one group. These are sums of item units, not WP, prices or weeks of supply.

Implementation details (Codex): always show Food; show producer groups when built or holding goods, and other groups when holding goods. Keep one compact goods row below the existing top stats; GUI hover text lists the component goods/quantities. Use full quantities before rounding the displayed total. Unknown goods use Other. The Stock screen retains per-good detail.

## Consequences

A shared stockSummary read helper feeds the GUI top bar and CLI header. No storage, production, consumption, AI calls or pricing changes. Readability checks cover desktop and narrow viewports.
