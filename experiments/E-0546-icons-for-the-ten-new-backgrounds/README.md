---
id: E-0546
title: icons for the ten new backgrounds
date: 2026-12-16
status: done
type: lab
question: Does E-0384's icon recipe give the ten new backgrounds icons that read at 20 px beside the old ones?
verdict: Yes, in one pass ($0.03); Haiku names every object and finds no stray pieces.
decisions: []
commit: f2925895b
---

## Question

The designer, 2026-12-16: "you can use api to generate icons for these" (the ten backgrounds of D-1103 point 1628).

## Setup

`gen.mjs a` (3x3, nine icons) and `b` (2x2, the Artist and three second takes): E-0384's prompt and style, the API's transparent background, `gpt-image-2.5-sunburst` medium, direct. Cut by E-0384's `cut-alpha.py`.

## Result

`samples/contact.png`. Two calls, $0.0297 (`cost.json`). The first takes ship as `v5/public/img/traits/background-<name>.png`; the unused second takes are Fighter (crossed clubs), Wanderer (a boot), Attendant (a hand bell). Craftsman and Healer keep the Artisan's and the Physician's icons, renamed.

## Verdict

The E-0384 recipe still works in one pass.
