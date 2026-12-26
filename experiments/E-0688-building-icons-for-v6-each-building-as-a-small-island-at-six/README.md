---
id: E-0688
title: "Building icons for v6: each building as a small island at six tiers, a pilot of ten"
date: 2026-12-26
status: done
type: lab
question: Do the islands of the farm, smithy, tavern and embassy work the same way for ten very different buildings?
verdict: "They draw well at the first try, but cannot be read at the size of an icon (point 2847); the Jobs screen uses the plain icons."
decisions: [D-1103]
commit:
---

## Question

The designer (point 2846): "pls check how we do the icons before, then apply the same concept, then give me a pilot of 10 first". It is FT-136: the building icons of the upgrade screen, now for the Jobs screen too. A pilot, not the bulk (tables.md "Before anything is drawn").

## Setup

`islands.py` writes the ten prompts in the words of the accepted sheets (E-0675 `tu-smithy-1`, E-0678 `tu-tavern`): one sheet a building, six tiers, 1536 x 1024; what stands in each tier from E-0648 `tiers.txt` as it is; the materials from place-art.md "The six tiers". New: how a place is seen that is no house (the mine a hill cut open, the arena an open ring, the garden with its glass house at the back, the pasture a barn beside its meadow). References: the farm for open places, the smithy for houses. `./run.sh jobs.txt`: Codex, no money, three at a time, 76 to 93 seconds a sheet, all ten at the first try. `python3 page.py OUT` cuts the islands and writes the page.

Quarry, Pasture, Cookhouse, Woodshop, Alchemy Lab, Reading Room, Garden, Dormitory, Torture Room, Arena.

## Result

Page: https://claude.ai/artifact/Pj4tuXA9KHfj9kjUVJDQzM (slug `b808b06e-d4d9-462c-bd55-85a1fb16c56a`; files `/mnt/work/airaider/airaider-splash/pages/building-icons-page`). They stand in the Jobs screen's mock (E-0687). Haiku: the same set as the smithy sheet; tiers in order, each building known when small; no people, letters or cut islands. Weakest: the torture room's tier V (looks like a throne room), the pasture's tier IV (silk racks look like shelves), tiers V and VI of the cookhouse and the woodshop near each other in shape; some tier VI pictures glow more than flat inks. Waiting for the designer.

## Verdict

The designer (point 2847): "the building icon is not legible at all". An island is a picture for about 350 px (the upgrade screen's next tier, FT-136), never an icon; small places take E-0670's plain icons.

## Next

Nothing. The other 39 buildings only if the designer still wants the islands on the upgrade screen.
