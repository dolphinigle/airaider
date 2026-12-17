---
id: D-0327
title: v5 unit art is a fixed set: one sheet per race, gender and top skill plus foe sheets, made once and shipped
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-02
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0316]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0041]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0316 generated a merc's sheet when the player hired it, and a captive's when the player kept it, in Luna mode only. Offline and Claude-stand-in games therefore had no unit art, and every hire cost an image call. On 2026-11-02 the designer asked what a fixed set would cost: one D-0319 sheet per race, gender and skill, each merc using the sheet of its highest-star skill ("good enough for prototype"). E-0041 built and reviewed the specs for every sheet with the designer over runs 10–24 (hot but safe for work; wide attack and work cells; furry men only, with wolf girls and dragon girls). The designer then ruled: "ok sounds good. all looks good. eh good enough for prototype. ok i think you can go ahead and generate image for all. goal: finish v5".

## Decision

- **Unit art is a fixed set made once and shipped with the game:** one sheet per race × gender × top skill, 6 × 2 × 31 = 372 sheets, plus 12 foe sheets, a normal one and a boss one per foe family. Each sheet is a D-0319 sheet (gpt-image-2 low, 2048x1024, a splash plus six poses) made from the reviewed specs in E-0041 (`specs/*.json`).
- **A merc shows the sheet for its race, its gender and its highest-star skill** (the designer: "assigned by the merc's highest-star skill"). A captive uses the sheet of its own race, gender and top skill. Working (Claude): ties go to the skill listed first in the game's skill order.
- **A game never generates unit images,** in any AI mode. The hire and keep image calls of D-0316 are gone, and so are the placeholder states that waited for them.

## Consequences

- Every mode, including offline and the Claude stand-ins, shows real art. Image spend is a one-off (about $3.20 at low) rather than a cost per hire.
- Two mercs with the same race, gender and top skill look alike. The designer accepted this for the prototype ("good enough for prototype").
- Engine (Claude): the game crops the splash and the six sprites from each sheet, keys out the magenta, and scales the splash by the race and gender height (E-0041 `HEIGHTS`, with a low-posture factor where the spec sets `posture`). The attack and work cells are about twice as wide.
- Changes design pages mercs.md and ui-ai.md (the image rules); D-0316 is superseded.
## Options considered

- Per-hire generation (D-0316): unique art per merc, but none offline and a cost on every hire.
- Medium quality for the set (about $15): richer art (E-0041 run 21), left for a later pass.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
