---
id: D-0913
title: Thrall restraints upgraded: middle is manacles and a collar, heavy is more common, and a gladiator chain harness is allowed
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0359]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0359 drew all 378 thralls with the D-0863/D-0864 restraint mix: about 31% none, 33% light, 24% middle and 13% heavy (48 rows). The heavy rows' only body piece was "a heavy iron chain round her waist, looped once like a belt" (13 of 48), which draws as a belt. D-0861 had listed harnesses among the fetish gear. The designer, reading the full set (2026-11-17), verbatim, in order:

> note for future thrall image genration: lacking body restraints? i thought we would have some chains / harness etc on the heavy ones?

> i think you probably want to upgrade: for restraints middle it has manacles and collar. also yea very small number of heavy restraints? harness are not fetish gear, its common on gladiators (see fire emblem games). ok try changing wolfkin man magic to restraint heavy, adding chain harness, collar, manacles (basically testing max restraints).

## Decision

- **Middle restraints are manacles and a collar,** both on every middle row (D-0863 had chained wrists or rope, with or without a collar).
- **Heavy restraints are more common.** The designer gave no number. Claude's draft for the next table: lift heavy from about 13% to about 25% of rows, taking the share from light and none on the Defiant-leaning temperaments (Defiant, Menacing, Resentful, Proud) first. Tune it on samples.
- **A gladiator's chain harness is allowed** (the designer: "harness are not fetish gear, its common on gladiators (see fire emblem games)"). It is iron links crossing the bare chest from both shoulders, meeting at a plain ring on the breastbone. It replaces the waist chain as the heavy rows' body piece. This amends D-0861's out-list, where harnesses had been named. Gags, blindfolds, leashes held by someone, spiked or glossy collars, cages and brands stay out.
- **The test is wolfkin-man/magic (E-0359 run t1),** moved from light to the maximum: chain harness, collar, and manacles joined by a short chain. Every pose keeps both hands on the chain.

## Consequences

- `check.py`, `spec-check.py` and `brief.md` no longer ban the word harness.
- The next thrall table re-deals restraints by the new middle and heavy pieces and shares. The 378 images in the game keep their art until a re-run.
- The heavy share numbers wait on the designer's read of the t1 sample.
