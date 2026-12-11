---
id: E-0493
title: Preserve Esne Autrey current art as a shared look
date: 2026-12-11
status: done
type: playtest
question: Can Esne Autrey’s current holy-warpriest set join the shared options with exact art and future inspiration retained?
verdict: Added Esne’s exact holy-warpriest set as another shared option and retained the look in both inspiration tables.
decisions: [D-1103]
commit: 5261e0646
---

## Question

The designer, verbatim: "add Esne autrey current art too".

Apply the standing promotion workflow (D-1103 point 1369 / E-0491). Latest source: `m51-mxhr6hmz`, Esne Autrey’s western male holy bulwark, ivory sleeveless cuirass, bronze trim and sun-carved warstaff. Preserve original files, source spec and reads; add another compatible shared look and its concept to the inspiration pool. E-0491 established exact-byte reuse and retained source flags.

## Setup

Promote the current delivered source as `westerner-man/holy-7`, for the Idealist archetype. Preserve the earlier six Holy options, sprite scale and effects. Run the existing image/sidecar integrity checks, table rebuild check, affected shared-look and dealing tests, typecheck, and browser asset decode. Reuse the existing asset; no new image, text or vision calls.

## Result

Added `westerner-man/holy-7`, Western human holy bulwark, from `m51-mxhr6hmz`, at the original 184 cm. All 19 WebPs and the effects sidecar are byte-identical; the exact written spec accompanies the exports. Native sources, inputs and existing receipts are snapshotted under raw/. Assets commit: `ac1bf77f`.

Only Idealist’s Holy assignment changes. All six earlier IDs, original fallback assignments and every other style row are unchanged. The canonical concept and the western male live inspiration table both retain the body, face, costume, equipment and colours. The source’s one historical flag (leisure 86.5% of idle) stays recorded. Alpha minima are zero and maxima are 254 or 255; approved pixels are retained unchanged, including the source’s 254-alpha splash. No new quality approval is claimed for the existing art.

Typecheck and all 17 affected shared-look/dealing tests pass. Browser production lookup selects the expected base; all 19 images decode and the effects/spec load. The repeat catalog builder preserves both designer-approved additions and is byte-identical. No engine suite, WP golden, bench, model call or regeneration was run for this art reuse. No prompt text changed.

D-1103 point 1382 records this pick under the standing promotion instruction, point 1369.

## Verdict

Esne’s current art is another western male Holy option, with the exact appearance available for future look inspiration and the existing choices retained.
