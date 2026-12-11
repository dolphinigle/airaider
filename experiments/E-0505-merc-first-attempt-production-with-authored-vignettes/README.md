---
id: E-0505
title: Merc first-attempt production with authored vignettes
date: 2026-12-11
status: running
type: lab
question: Can the untouched merc inventory run with the reviewed separate splash pose and vignette fields while retaining every earlier attempt?
verdict: First-attempt inventory reconciled against the fenced pilot and previous production, current renderer capture in progress
decisions: [D-1254, D-1255, D-1256]
commit: 24453b0a2
---

## Question

The designer authorized resuming subscription image generation with the new vignettes. Bring only untouched merc IDs into a new receipt version using the E-0501 catalog and renderer.

## Setup

E-0499 V2 stopped durably with 1,691 unstarted IDs within its own log. Reconcile against all prior production and E-0502. The approved fencing pilot, `catkin-man/two-handed-graceful-6`, already has a native splash, its frozen inputs and its existing combined review. Keep that partial outside the new queue. The new first-attempt inventory has **1,690 looks, at most 3,380 distinct source roles and at most 1,690 combined Luna-medium sprite reads**. This run uses the ChatGPT subscription, with **$0 paid API cost**. Subscription image and model quota apply. The already-started looks, deferred pair, provider moderation and earlier sprite holds stay in their original archives.

Use a new `raw/vignette-v1` capture, current separate `poses.splash` and `ArtSpec.vignette`, and compare each exact prepared spec and prompt against E-0501's reviewed render index before any source request. The first normal image-bearing look runs alone before the three workers. Transparent painted splash with isolated faces, opaque magenta sprites with ink and without effects. Keep native files, exact prompts, template, ordered references and receipts. One combined sprite review after code checks for each admitted version, with splash and face vision deferred. Reuse the E-0499 finite continuation and media-first checkpoint. Treat this launch as the same natural daily window already used by E-0499; at most three later advertised resets within the captured weekly window. No rerolls, accounts, accelerated resets or credits. Stop on provider moderation, ambiguous evidence or unproven quota refusal. A proven image-free 429 can schedule one probe after the next advertised daily reset.

## Result

The prior production directories show 55 earlier claims. All 1,691 remaining IDs have no old production or installed-media overlap. One overlaps the E-0502 fencing splash, yielding 1,690 fully untouched looks. E-0499 remains stopped. No prior source, receipt, table or prompt changed.
