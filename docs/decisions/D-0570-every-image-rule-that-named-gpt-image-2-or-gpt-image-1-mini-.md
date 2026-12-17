---
id: D-0570
title: Every image rule that named gpt-image-2 or gpt-image-1-mini uses gpt-image-2.5-sunburst at the same size and quality (same price, better art)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0206]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The v5 image rules were written for `gpt-image-2` at `low` (D-0313 replaced `gpt-image-1-mini`):
- buildings (D-0317);
- rooms (D-0318);
- the D-0319 character sheets and foes (D-0310);
- minor art and icons (D-0400, D-0550);
- tile pictures (D-0560);
- the cost rule (D-0209).

E-0206 round 6 measured the newer models on this account at the published rates. `gpt-image-2.5-sunburst` costs the same as `gpt-image-2` at low (196 output tokens, $0.0083 for a 1024 splash) and less at medium ($0.0155 against $0.055). It draws at least as well, and it is the unit art model (D-0565, D-0569).

## Decision

The designer, verbatim: "also amend any rule where previously suing gpt-2-mini should use gpt-2.5 since its the same price and just better."

- **Model:** every image rule that names `gpt-image-2` or `gpt-image-1-mini` now uses `gpt-image-2.5-sunburst`.
- **Unchanged:** the size, the quality, the layout and the prompt. Sunburst is the version the unit art uses; Flare costs the same and is faster, and can replace it where speed matters.
- **This amends** D-0209, D-0310, D-0317, D-0318, D-0319, D-0323, D-0327, D-0400, D-0550 and D-0560 on the model only.

## Consequences

- **Prices stay the same at low.** A new batch is priced first as before (D-0209).
- **Art already made stays** until it is regenerated for another reason.
- **Code:** `v5/scripts/gen-building-sheets.mjs` calls `gpt-image-2.5-sunburst`. Experiment scripts are records, and keep the model they ran.
- **Design page:** ui-ai.md (Images) is updated.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
