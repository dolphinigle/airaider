---
id: D-0834
title: Western humans are the castle, Roman and Greek cultures; olive-skinned Mediterranean looks are Southern
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0820 and D-0824 described the Western human as "European, medieval to Mediterranean (Greco-Roman, Latin)". After changing the mask to "European or Greco-Roman human" (D-0833), the designer said what was meant, 2026-11-16, verbatim:

> basically we want western people to include those castle cultures, roman cultures, greek, and the like. not olive skinned mediterannean. olive sinned meditarenann should go to southerner

## Decision

- **Western human:** the castle cultures (medieval European), Roman and Greek cultures, and the like. The word "Mediterranean" is not used for it.
- **Southern human:** takes the olive-skinned Mediterranean looks, beside desert, beach and tribal.
- The masks do not change: "European or Greco-Roman human" (D-0833) and "Persian or Polynesian human" (D-0824, D-0825). This amends the look column of D-0820 and D-0824 for these two races.

## Consequences

- `docs/design/human-races.md` (the page the art session reads) carries the new wording: a Western set is fair-skinned castle, Roman or Greek; an olive-skinned Mediterranean character is drawn as a Southern human.
- No engine rule changes; the builder's comments, docs and stand-in name lists follow the wording.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
