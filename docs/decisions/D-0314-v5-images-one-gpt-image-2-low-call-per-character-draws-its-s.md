---
id: D-0314
title: v5 images: one gpt-image-2 low call per character draws its splash and three battle poses at 1536x640
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0313]            # e.g. [D-0003]
superseded-by: D-0319    # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0035]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0313 drew a character's splash and its sprite sheet in two gpt-image-2 low calls (about $0.009). E-0035 run F drew all four figures (splash, idle, attack, hurt) in one call at 1536x640: about $0.004 at low, $0.023 at medium and $0.088 at high, with a more consistent design than two calls. The designer, 2026-11-01: "yea low looks servicable. medium definitely best. try high once so i can see too." Then: "anyways yes i agree, low is good, use that and use only one call."

## Decision

- **One call per character** (designer): `gpt-image-2`, `low`, **1536x640**. It draws the splash (left, full height) and the three battle poses (idle, attack, hurt), about $0.004. The prompt is `experiments/E-0035-*/combo.mjs` (Use, Subject, the four numbered figures, Style, Background).
- **Foes:** each family's normal foe and boss use the same call shape (D-0310); a foe's splash can serve the boss card or the bestiary.
- Everything else in D-0313 stands: never medium or high for game images, the crisp anime style line, a flat magenta background keyed out.
- Working (Claude): `split.py` is taught to cut four figures (the splash, then three poses on one scale).

## Consequences

- About $0.004 a character; a 100-recruit roster is about $0.40.
- The splash (the merc's photo) is about 500x640 pixels, smaller than D-0313's 640x1024; enough for the prototype.
- D-0313 is superseded; CLAUDE.md and NOW.md name the one-call setting.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
