---
id: E-0400
title: Merc effects read, all 810 v3 merc sets
date: 2026-11-24
status: running
type: lab
question: Does the Unit Effects read (E-0399's tools/fx-read.py, the skill as the hint) give every v3 merc set usable points, items, glow circles and arcs?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer, D-1103 point 271: "While were doing enemh design you should ask haiku to work on all the merc for particles too." E-0399 read 12 merc sets by hand; this reads all 810 merc sets (the 378 thrall sets were not asked) so every merc has its `.fx.json` for the effects system. What would change our minds: many sets flagged or with no attack arc, which would point at a prompt or hint fix before the enemy sheets are read the same way.

## Setup

- `python3 run.py` (this folder): for each race-gender folder in `v5/public/img/units/`, every v3 merc skill set (`v5/src/web/unit-art.json` `v3`, keys without `thrall`) through `tools/fx-read.py` on the merc layout (two montages, 12 frames), 4 reads at a time, Haiku through the Claude CLI (subscription; about $0.007 a set at API rates, about $5.70 in all).
- The hint: `a <race> <gender> mercenary, <the skill's weapon line>` from the `HINT` table in `run.py` (for example bow: "an archer: a bow (launcher)"; animal-companion: "fights beside an animal companion (the animal is a companion item)").
- Out: `reads/<race-gender>/<skill>.fx.json` and an overlay contact sheet for the designer's gallery (`-overlay.jpg`, not committed); each `.fx.json` is copied beside the set's frames as `v5/public/img/units/<race-gender>/<skill>.fx.json`.
- Resumes: a set with a read is skipped. Claude does not look at the overlays one by one (AGENTS.md: never read many images); the counts below come from the reads' own code checks.

## Result

Running (started 2026-11-24). The first 32 sets: 12 frames each, 1-2 arcs, 3-10 flags a set.

## Verdict

## Next

- When done: the counts (sets with no attack arc, flags by kind, cost), and a small overlay gallery for the designer if the flags call for it.
