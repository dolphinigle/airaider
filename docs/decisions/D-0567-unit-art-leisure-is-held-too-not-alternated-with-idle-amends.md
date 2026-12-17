---
id: D-0567
title: Unit art: leisure is held too, not alternated with idle; amends D-0566
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0566]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0206]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0566 item 2 had leisure alternate with idle A, which is why it also required leisure to be a standing pose.

## Decision

The designer, verbatim: "actually leisure shouldnt alternate either".

This amends D-0566 item 2; the rest of D-0566 stands.
- **Leisure is held,** like serious: shown on its own, never alternated with idle.
- **The standing requirement falls away** with the alternation. The leisure pose is the merc's own off-duty moment (the tankard toast, juggling vials), and should still read differently from the rest frames.

## Consequences

- **Animation now:**
  - idle loops A and B;
  - walk alternates A and B;
  - victory alternates with idle A;
  - serious and leisure are held;
  - hurt plays idle, then hurt;
  - attack plays idle, wind-up, then the attack;
  - rest and work each loop their A and B.
- **The Fable prompt brief** in NOW.md and the design page ui-ai.md (Images) are updated.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
