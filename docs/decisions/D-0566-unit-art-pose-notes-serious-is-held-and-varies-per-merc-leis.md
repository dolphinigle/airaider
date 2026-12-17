---
id: D-0566
title: Unit art pose notes: serious is held and varies per merc, leisure alternates with idle, rest varies (eating, dozing); amends D-0565
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0565]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0206]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0565 (accepted the same day) set the FINAL unit art design. Its sheet asks for serious as "arms crossed" for every merc, describes rest A and B as one sitting pose breathing, and holds leisure while victory and serious alternate with idle. Before the prompt refinement, the designer added notes for Fable.

## Decision

The designer, verbatim: "pls add notes for fable later: (1) serious shouldnt alternate with base. (2) leisure one should. (3) ensure that serious poses depends on the merc, not all cross arms. (4) rest one can include eating, dozing off, etc."

This amends D-0565 items 2 and 3; the rest of D-0565 stands.
1. **Serious is held:** shown on its own, never alternated with idle.
2. **Leisure alternates with idle A.** Leisure stays a standing pose, so the swap reads as a gesture, not as a jump between sitting and standing.
3. **Serious depends on the merc:** the pose comes from the merc's persona and kit, for example arms crossed, a hand on the hilt, glaring over the shoulder or tapping a flask. It is not arms crossed for everyone. Each spec gets its own serious pose, as each has its own idle and hurt.
4. **Rest A and B can be any off-duty rest that loops:** sitting and catching their breath, eating, dozing off (head nodding), and so on, picked per merc. The two frames stay one pose with a small change between them.

## Consequences

- **The Fable prompt refinement (next, D-0565) carries these notes.** The sprite prompt names the serious and rest poses from the spec rather than fixed text. The spec rewrite before the full run adds a serious pose and a rest pose per spec, beside the trade and leisure poses.
- **Animation:**
  - idle loops A and B;
  - walk alternates A and B;
  - victory and leisure each alternate with idle A;
  - serious is held;
  - hurt plays idle, then hurt;
  - attack plays idle, wind-up, then the attack;
  - rest and work each loop their A and B.
- **The design page** ui-ai.md (Images) is updated.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
