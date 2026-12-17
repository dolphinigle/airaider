---
id: D-0905
title: A missing bulge alone never earns an image redraw
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0354]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0354's full-size image checks marked 125 of 408 mercs must-redo. 29 of them had a missing bulge in the splash, and 16 had nothing else wrong. The bulge (D-0835, D-0837, D-0838) depends on the garment and pose as much as on the words, so a faint one comes back often.

## Decision

The designer (2026-11-17, verbatim): "if the issue is only missing bulge, it does NOT deserve a redraw. pls put this in rules".

- An image whose only fault is a faint, hidden or missing bulge is kept. Checkers note it and pass it.
- An outlined or explicit bulge (a penis or testicle shape, a ball) is still a must-redo, filed as SFW.
- A row with a missing bulge and another must-redo fault is redrawn for the other fault. Its spec keeps the better garment wording, so the redraw may fix the bulge too.
- Spec writers still write the garment and pose so the bulge shows (pose-writer rules).

## Consequences

E-0354's re-roll drops its 16 bulge-only mercs (109 left, about $2.32). The rule is written into E-0354 `image-check-brief.md` and `reroll-proposal.py` (bulge removed from the must-redo kinds) and E-0206 `pose-writer-rules.md`. It applies to the thrall images (E-0359) as well.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
