---
id: D-0837
title: Unit art: the bulge has two settings, none or large; very large is dropped
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0835]
superseded-by: D-0838            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0354]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0835 gave the bulge four sizes (no words for small and medium, a large and a very large phrase). E-0354 run `bulge2` drew 8 men with a bulge across the races (splash only): the very large phrase drew a pronounced dome on fitted leather (the elf bear) and clear fullness on tight leather (the wolfkin); large was clear on some garments and faint on others.

## Decision

The designer, 2026-11-16: "ok remove xlarge. they sometimes get too explicit or ruins the image proportions. the orc one is particularly good."

1. A man's `bulge` is `none` (small and medium: no bulge words) or `large`: "whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape", word for word in `clothes` after the lower garment. No very large size.
2. Everything else in D-0835 stands: the table sets it (about half of the bara, musclegut and bear men, a few hunks, counts in the quotas); nothing hangs over the front; a garment that can show it; the sprite prompt leaves the phrase out (the designer: "pls add crotch shouldnt be mentioned in sprites, probably just confuse it").

## Consequences

E-0206 `pose-writer-rules.md`, E-0354 `quotas-v4.json`, `brief.md` and `table-check.mjs` say none or large; the five other races' men tables have their xlarge rows turned to large. The human tables are rewritten under it (the designer: "after this, you'll have to redo the table").

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
