---
id: E-0544
title: Add Blidger Rowanpelt's black-furred greatsword art as another shared look
date: 2026-12-16
status: done
type: playtest
question: Can Blidger's newest art, with its fully painted splash, join the wolfkin male two-handed heavy looks with the exact files and concept kept?
verdict: Added as an eighth two-handed heavy look for wolfkin men, files unchanged, concept in both inspiration tables.
decisions: [D-1103]
commit: ac7b51a8a
---

## Question

The designer, verbatim: "add blidger rowanpelt image that i just generated in my playthrojgh to the game. when i say add, put it as another option for his type (in this case, wolfkin male etc0" / "splash is now fully painted".

The standing promotion (D-1103 point 1369, E-0491, E-0493), on the newest set `m1-mxqb1ctq` (sprites finished 2026-12-16 22:49; its splash is the one of `m1-mxqaab8x`).

## Setup

`promote.py` copies the 19 WebPs and the effects sidecar to `wolfkin-man/two-handed-heavy-8`, writes the spec, and adds the concept to `looks.json`, `installed.json`, `style-mapping.json` and the wolfkin-man rows of `pools.json`. Then `node scripts/even-looks.mjs` shares the archetypes out again. `check.mjs` loads the look in a browser (a Vite server on port 5499, `/ai/` blocked). No picture, text or vision calls.

## Result

- Files byte-identical to the source; the native PNGs, prompts and reads are in raw/. Assets commit `8087f2d00`.
- The splash is a full painted opaque panel (D-1273), the first designer pick of that kind. The shared spec says so (`_offlineSplashDelivery: opaque-panel-v1`), else the delivery check expects a cutout and a later redraw would pad the splash as one.
- He is assigned his own archetypes, reluctant hero and genius. The even split (D-1103 point 1623) gives the look 17 archetypes, the other seven pictures 18 each. Only this group's split changed.
- The source's own check flags stay recorded: the windup frame touches its edge, and the leisure pose is 77.8% of the idle's size. No frame was looked at for this.
- Typecheck, the 27 shared-look and dealing tests, and the browser lookup with all 19 images pass. The full suite was not run.
- **Open:** E-0473 `build-style-table.ts` no longer reproduces the committed catalog (before this change a rerun already rewrote 244 rows of `looks.json` and the mapping), so the rows here were inserted directly. Do not rerun it without finding that drift.

## Verdict

The black-furred greatsword wolf is another shared option; the seven earlier ones are kept.
