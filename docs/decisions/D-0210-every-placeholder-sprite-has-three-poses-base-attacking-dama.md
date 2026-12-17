---
id: D-0210
title: "Every placeholder sprite has three poses: base, attacking, damaged"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0199 gave v4 one placeholder sprite per merc weapon style and foe role; per-pose art was out of v4. Testing poses on 2026-10-24, the designer: "attack is great. hurt is terrible, the pose is wrong" · "i think you need to DICTATE the poses to the ai instead of letting them decide" · "pose it like he's defending an attack with his sword" · on one combined prompt for all three poses vs one image per pose: "B is far better" · "ok use gpt image 1.5 medium for the placeholders for v4." · "amend your plan so all have three sprites: base, attacking, and damaged."

## Decision

Everything in D-0199 stands, plus:
- **Every placeholder sprite, merc and foe, has three poses: base, attacking, damaged.** The GUI shows the attacking pose while a unit acts and the damaged pose while it is hit.
- **Made with one prompt per unit** that draws all three side by side (three panels), then cut apart. Poses are dictated to the model, never left to it; the damaged pose is a brace against the blow (a guard with the weapon or shield), not a recoil.
- **Model: `gpt-image-1.5` at `medium`** (designer; D-0209: placeholders never get `high`).

Working (Claude): sheets already paid for at `high` stay; `v4/tools/sprites/sheet.mjs` + `split.py`; the manifest records each pose's size so the GUI scales a unit's three poses together.

## Consequences

- design/v4-scope.md: per-pose art moves out of "Out of v4"; logged under "Changed during v4".

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
