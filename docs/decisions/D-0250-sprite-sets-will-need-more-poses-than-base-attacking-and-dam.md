---
id: D-0250
title: "Sprite sets will need more poses than base, attacking and damaged (a buffing pose first); not in v4 for now"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

v4's fight sprites come in three poses: base, attacking, damaged (D-0199 → D-0210). The designer, 2026-10-25: "for spriteset, we probably want more than the current three (base, attacking, damaged), e.g., we want (buffing) too. not for v4 tho" — then "(or at least not for v4 now, maybe for v4 later when we got closer)".

## Decision

- **The real game's sprite sets need more poses than base, attacking and damaged.** A buffing pose (casting a support card) is the first named.
- **Not in v4 now.** It may come to v4 later, closer to the real game.

## Consequences

- The Grand Plan's art cluster (13) counts poses per sprite set when it prices the art pipeline. Each pose multiplies the image count per merc and foe design.
- Which other poses (healing, moving, Death's Door, dead) are wanted is open.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
