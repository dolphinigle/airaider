---
id: D-0312
title: v5 character images: gpt-image-1-mini at medium for merc splash and battle sprites; E-0033 run 4's splash is the style target
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0313   # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0033]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0033 tested `gpt-image-1-mini` at low, medium and high for a merc's splash (the photo) and its battle sprite sheet, aimed at the Live A Hero reference (D-0311). The designer, 2026-11-01: "ok medium is definitely a huge improvement." Then: "yea mini-medium is decent. then run4-splash-medium looks the best. artstyle wise. run5-splash high is good but wrong arstyle."

## Decision

- **Character images use `gpt-image-1-mini` at `medium`** (designer): the merc's splash (its photo, one full-body figure) and its battle sprite sheet (three poses: idle, attack, hurt). About $0.013 each, so about $0.026 a merc. Foes get sprite sheets only, at the same setting. This raises D-0209's `low` default for v5 characters; everything else in D-0209 stands (no `high`, price every batch).
- **The style target is E-0033 run 4's medium splash** (`experiments/E-0033-*/samples/STYLE-TARGET-run4-splash-medium.jpg`, prompt in `splash.mjs`): bold clean lineart, vivid saturated colors, glossy cel shading with rim light, sparks and streaks, a dynamic splash pose, a bara build. Run 5's `high` is a different, more painterly style and is not wanted.
- **Battle sprites follow Live A Hero's:** full-proportion, three-quarter view, flatter than the splash, drawn small with a wide margin (E-0033 run 5).
- Working (Claude): run 4 used a flat magenta background, run 5 a transparent one. Whichever keeps run 4's look wins in the build; magenta keys out with `split.py`.

## Consequences

- A merc costs about $0.026 in images; a roster of 100 recruits, about $2.60.
- The v5 build's image prompts start from `splash.mjs` and `run5.mjs`.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
