---
id: D-0573
title: Unit art faces: three-quarter view stays the base, but each face's head and shoulders may move with its expression; amends D-0565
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

D-0565 set the four faces in three-quarter view "with the same angle on all four". The prompt said "every portrait at the same angle", wording from E-0206 round 9 draw b to keep the faces matching, so the four came out in one pose. The designer asked whether that was the prompt or the model's choice.

## Decision

The designer, verbatim: "also for the four faces you dont have to make all of them hold the exact same pose, just checking its not a prompt thing and just the ai deciding to do that"

It was the prompt. This amends D-0565 item 1 (the faces):
- **Three-quarter view stays the base:** the head turned about 30 degrees to the right, the eyes on the viewer.
- **Each face's head and shoulders may move with its expression:** a tilt, the chin raised, a recoil. They no longer hold one angle.
- **The wording:** E-0206 `prompt-final.mjs` `portraits` replaces "every portrait at the same angle" with "the head and shoulders move with each expression (a tilt, the chin raised, a recoil)".

## Consequences

- **Not yet drawn with the new wording.** The test mercs' faces in the game keep their one angle until a splash call is redrawn, about $0.017 a merc.
- **The design page** ui-ai.md (Images) is updated.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
