---
id: E-0163
title: WP refactor step C readouts: the effect lines, the card and the previews read buildingWp (vitest and the Research GUI script)
date: 2026-11-10
status: done
type: sim
question: Do the Research effect lines, the building card and tile, and the before and after previews all read the one buildingWp figure, say the same words in both UIs, and leave every number unchanged?
verdict: Yes. test/wp-readouts.test.ts (9 tests) and the extended test/gui/research.mjs (3 widths) pass; the full suite passes except two views.test.ts cases that already fail on 52efdf5d; the golden (wp-golden.test.ts) is unchanged.
decisions: [D-0503, D-0504, D-0505]
commit: the commit that adds this record, on code/wp-refactor
---

## Question

Step C (readouts) of the WP refactor changes only what the UIs print. Result to look for: no number moved (the golden still holds), every node line names its half from data, and the GUI and text UI print the same figures.

## Setup

- `cd v5 && npx vitest run test/wp-readouts.test.ts test/research.test.ts test/boosts.test.ts` then the full suite under the flock.
- GUI: `npx tsx test/gui/research-save.ts <dir> --weeks 120` (seed 3, auto-player), Vite on port 5199 with `AI_PROXY_PORT=5198`, AI off, `/ai/` aborted, `node test/gui/research.mjs --dir <dir>` at 1280, 1024 and 420 px; the new checks are the Mess Hall step and extra lines, the picked step's work line and the card's work line and note. Server killed by port.

## Result

- 9 new tests pass: every node's line names effectiveness or base exactly when its `raises` says so; `raisesOf` per kind; the Research tree and the text UI print the same line; `buildingKey.workText` equals the tip; the Prestige note and the Morale note; the text card equals the GUI's words; an assign preview's `to` matches the real assign within a rounding; a tier step's preview moves the right half (Mess Hall: effectiveness; Garden: base and effectiveness; Library: effectiveness only).
- research.mjs: all checks pass at the three widths, including the new ones.
- Full suite: 709 of 712 passed before the wording expectations in test/boosts.test.ts and test/research.test.ts were updated (now passing); the two failures left are `views.test.ts` "two goods" and "assign before it is pressed", which fail identically at 52efdf5d and e6ceaeba (the auto-played seed-7 fixture), untouched.
- `wp-golden.test.ts` passes unchanged: no number moved.

## Verdict

The readouts are in and tested; nothing numeric changed. The designer reviews the wording ("+15% Food effectiveness", "+2 base Food a merc", the card's note) in play.
