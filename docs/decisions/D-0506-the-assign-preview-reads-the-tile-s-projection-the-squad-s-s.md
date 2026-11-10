---
id: D-0506
title: The assign preview reads the tile's projection: the squad's slots idle and a running toggle counts on both sides
status: accepted
date: 2026-11-10
decided-by: claude
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0163]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Review of the WP refactor (step C, D-0505) found the assign preview's "work A → B" disagreed with the tile and with the next End-week projection: `from` ignored the squad (a full squad's Job slots idle on the tile), and `to` added the worker's toggle-less share to `from`, so a running toggle was left out of the new worker's part and a candidate on the squad still counted.

## Decision

An assign choice's `from` is `buildingWp` with the End-week context (`wpCtx(s, awayNow(s))`: the squad's, the loaned and the taught students' slots idle). `to` is `buildingWp` with the candidate added to the staff through the same function (`staff` option), so the toggles the stock covers count on both sides; a candidate who is away or taught adds nothing (`to` = `from`). The choice's `wp` stays the worker's own share (`jobOutput`).

Also in this pass: `trainerOutput` returns `workerWp` (no hand-written per-worker formula), a tooltip's base part prints with `figText` as the card does, and the text card prints "No Job" only for a building without a Job.

## Consequences

Amends the assignment half of D-0505 (its Consequences said `to` adds the rounded share and leaves toggles out; that no longer holds). The tile, the card, the picker and the text UI now read one figure. Each choice costs one extra `buildingWp` per free-slot candidate; no number of the real week moved (golden unchanged).
