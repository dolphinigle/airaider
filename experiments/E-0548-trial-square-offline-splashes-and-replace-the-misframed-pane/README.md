---
id: E-0548
title: Trial square offline splashes and replace the misframed panels
date: 2026-12-16
status: running
type: lab
question: Can a square prompt deliver a complete 3:4 scene and can a standalone expansion repair a published painting without disturbing its other art?
verdict:
decisions: [D-1273]
commit: 470b04978
---

## Question

The designer said "ok delete all those. then resume the image generation and make sure it works. did the pilot you do work". [E-0547](../E-0547-audit-merc-and-thrall-splash-framing-and-square-offline-prom/README.md) found 405 installed paintings made from non-square sources. Its regression tests were text only.

## Setup

Two real subscription image pilots, paid API budget $0. The first uses the corrected offline builder's square instructions on Orc man Animal Handling 4. The second expands the exact Catkin woman Roguery 4 painting into a standalone opaque 3:4 scene. Check the native dimensions and the game-ready panel after export. Keep every sprite, portrait, effect, assignment, and original receipt. Each pilot gets one attempt.

## Withdrawal

The 405 affected WebPs from the E-0547 list total 674,295,184 bytes at media revision `6524abaf05cb1bd92b3afc7884906e43605b9519`. Before removing them from the shared game, `withdraw.py` verifies the registry path, image dimensions, source format and Git blob for each entry and preserves the original references in `raw/originals` with a SHA-256 manifest. Keep the original sources for exact restoration. Vite's shared-look availability check requires the splash alongside the idle sprite and spec. While the file is absent, normal selection falls back to available art. The existing registry and assignments apply again when a replacement is installed and the catalog is loaded.

## Handoff

E-0536 v1 is stopped. Its captured worker still has the old prompt. Never start it to pick up the changes. All new art work uses the subscription and separate receipts.
