---
id: D-1090
title: "The Inn is an outlier, balanced separately for now: nothing else is pegged to it (the unified rarity formula, other kinds' worth)"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-1087, D-1089]
superseded-by:
evidence: []
sources: []
---

## Context

E-0380 (D-1087) derived a recruit's and a captive's worth from the Inn's work (`innWorkFor`, the captive floor), and the D-1089 concept proposed the Inn's star curve as the one rarity formula with recruits as its baseline.

## Decision

The designer, verbatim (2026-11-20): "ok when i say "peg to inn", this is very incorrect. i think we can put inn as outlier, pls record and save this part. INN IS OUTLIER. we can come back to it, but the rule of thumb is to balnce inn separately for now."

1. The Inn is an outlier: it is balanced on its own.
2. Rule of thumb: nothing else is pegged to the Inn. The unified rarity formula (D-1089) is not the Inn's curve. Other kinds' worth (captives, the Market's tickets, quest Unknowns) does not derive from the Inn's work.
3. To come back to later (the designer: "we can come back to it").

## Consequences

- To revisit when the rarity system is built: the captive's worth and floor (`floorOf`, `ticketValue` for captives read `innWorkFor`, E-0380) and the quest Unknowns' recruit worth on the paper (`UWORTH` in derive.mjs reads `innWork`) are pegged to the Inn today. They stay as built until the rarity system replaces them; no change now.
- The D-1089 concept page drops "the Inn's curve becomes the recruits' curve".
