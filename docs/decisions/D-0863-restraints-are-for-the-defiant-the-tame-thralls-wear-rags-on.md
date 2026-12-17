---
id: D-0863
title: Restraints are for the defiant: the tame thralls wear rags only, most others one piece
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
related: [D-0861, D-0862]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0358]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0861 tied restraint weight to temperament (light, middle, heavy), and E-0358's first eight samples put a collar or cuffs on every thrall, mostly snug collars. The designer, reading them (2026-11-16), verbatim, in order:

> you are too collar/cuffs heavy i think. pls dont make EVERYONE wear them, especially the more docile ones. some can even just have rags and not have restraints. restraints are MEANT for the more defiant ones.

> although some docile with restraint can be fine. i think you want a "ideal" table for it

> basically the above table should instead be PROPORTION, how many should have etc

> for collar, make them a bit looser.

> the "neck fitting" collars seems choking and makes ppl uncofmrotable.

> specifically, VARY it a bit

## Decision

- **Four restraint weights:** none (rags only); light (one piece, a collar or a pair of cuffs, no chain); middle (chained wrists or rope, with or without a collar); heavy (fetters, a body chain, the rare wooden pieces). Restraints are mainly for the defiant ones.
- **Each temperament has an ideal proportion of the four, not one fixed weight,** so a few docile thralls may be restrained and a few defiant ones not. The thrall table is written to these shares (Claude's draft numbers in `experiments/E-0358-*/temperaments.json`, tuned on samples). With each temperament weighted equally that is about 34% none, 36% light, 20% middle, 10% heavy.

| Temperament | none % | light % | middle % | heavy % |
|---|---|---|---|---|
| Defiant | 0 | 10 | 40 | 50 |
| Dangerous | 0 | 0 | 30 | 70 |
| Shy | 50 | 40 | 10 | 0 |
| Devoted | 70 | 30 | 0 | 0 |
| Docile | 60 | 30 | 10 | 0 |
| Obsessive | 60 | 30 | 10 | 0 |
| Captured noble | 20 | 50 | 30 | 0 |
| Unruffled | 30 | 50 | 20 | 0 |
| Cheerful survivor | 60 | 30 | 10 | 0 |
| Charmer | 40 | 50 | 10 | 0 |
| Schemer | 10 | 30 | 50 | 10 |
| Enduring | 20 | 50 | 20 | 10 |
| Resigned | 30 | 50 | 20 | 0 |
| Earnest worker | 70 | 30 | 0 | 0 |
| Serene | 60 | 30 | 10 | 0 |
| Dramatic | 20 | 50 | 20 | 10 |
| Cold | 20 | 50 | 30 | 0 |
| Fearful | 20 | 50 | 30 | 0 |
| Resentful | 0 | 10 | 40 | 50 |
| Masochistic | 40 | 40 | 20 | 0 |

- **Collars hang loose and low,** resting on the collarbones with clear space at the throat, never fitted to the neck; and they vary (a broad heavy collar, a thin ring, a rawhide cord collar hanging like a necklace, a band, with or without broken links). A front ring stays a rare deliberate pick (the image model adds one by default; E-0358 t1).

## Consequences

- The thrall table carries a restraint weight per row drawn to these shares and a collar style per collared row, spread like any quota.
- The image prompts say the collar sits loose and low (the shared THRALL line in `experiments/E-0358-*/thrall.mjs`).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
