---
id: E-0505
title: Merc first-attempt production with authored vignettes
date: 2026-12-11
status: running
type: lab
question: Can the untouched merc inventory run with the reviewed separate splash pose and vignette fields while retaining every earlier attempt?
verdict: Subscription drawing resumed on 1690 untouched looks using the frozen reviewed vignette renderer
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

The current renderer snapshot and independent render index were frozen under `raw/vignette-v1`. Capture SHA-256 `5033ff7e40b7fa6da810fa42fbd7199faaa3a8d43dfe44a97fe776982a1610ad`, controller commit `d7b67bb79`. Preflight and service startup reported 66% weekly subscription allowance remaining and ordinary usage allowed. All 13 inherited receipt/quota/checkpoint tests passed. The frozen first look matched the reviewed concept, spec and both prompt hashes, with 694 splash words and 1,393 sheet words. The check rejected a deliberately mismatched prompt hash. Its pose spins the chakram on one finger. The authored setting places it on a painted stone overlook.

Window 1 service `airaider-e0505-merc-vignette-v1-w1.service` started at 15:11:21 UTC (22:11:21 WIB), invocation `e32db8f760864dc9b3d6c39115ddf0fb`. Window SHA-256 `cba6ab2cc8e4b2477d65611938251a8850b363dcd614609eee330db4f1779dcc`. The first transparent splash worker launched for `easterner-man/unorthodox-ranged-3` at 15:11:27.372138 UTC. Its request, attempt marker, worker log and prepared files are under `raw/vignette-v1/window-1/easterner-man/unorthodox-ranged-3`. The source prompt SHA-256 is `a6c369386112c7b3e8885f02835d334327901c922536c6e1ca20df8f113c7957`. The first native PNG was admitted at 15:12:41.190261 UTC (1,247 × 1,261 RGBA, 28.74% fully clear pixels, SHA-256 `3e4fbb87f26800a234ae146f17f48e9ea4edef7d306c6f45a9732066b2ec5a2e`). The sheet request followed at 15:12:41.520837 UTC, with the frozen template followed by that exact uncut splash as its two references.

The native sheet passed code checks and was admitted at 15:14:02.185149 UTC (SHA-256 `6b3e4f0009886b1f9c59b19b5d7d481893272b6669277412abc4c7136fb78dec`). The first complete pair passed its single Luna-medium sprite read (receipt SHA-256 `8b91b27b88206cdb635e8328155c8e62a37e028133494b034e822736dfc7f4ca`). Portrait and splash vision remain pending. The first delivery was published media-first at 15:15:36 UTC: media `256ba9e198ca64d7a157ad050774c179c31698b6`, registry `73c3da818b20ce9e025bbbfde1cc2b5fd4f1dcc8`.

## Initial rollout

The three workers opened after that first pair. At 15:15:47 UTC, one look was published, three were in flight and 1,686 were untouched.

Run `python3 merc-vignette.py status` from this experiment. Receipt directories record one-shot startup, ordinary requests, original PNGs, combined sprite reads, media-first publication and any confirmed natural reset. The E-0499 display label inherited by the service and timer is cosmetic. The unit names, executable, capture, window and output paths all identify E-0505.

## Shared worker scheduling

E-0506's queued advisory lock on slot 2 still waited while E-0505 recycled three slots. Use a separate `vignette-v2-fair` capture and keep the prior controller and runtime frozen. Drain V1 using its existing stop marker so an admitted call can finish and approved media can publish. Verify the stopped invocation, classify all its original IDs, retain all holds and carry only hash-proven deferred inputs and native sources. V2 uses merc slots 0 and 1. Thralls have slot 2. Both queues retain their original source limits and subscription windows.

The V1 stop marker was recorded at 15:29:01.724112 UTC. V1 drained at 15:30:46.871199 UTC with 11 claimed looks: five published, five sprite holds and one deferred, plus 1,679 untouched. It retained all 21 native images from 21 source requests and seven combined reads. Terminal SHA-256 `8cf982c5b8964339013355703669a44cdea33c1ffe854bb84afebb508915938b`, media `3bfd49982ba76e248dacc07032346d1145a3b46d`, registry `b9b405e25be354aec26e09795037cc2637c8d9c2`. The original timer is disabled with no next firing. E-0506 acquired slot 2 during the drain and delivered its first source pair.

Fair V2 capture `4cf7fca77ead0cc6df3885975e82dd14b78f30883967a44d99b339fb1247eb29` contains 1,680 pending looks and at most 3,359 missing source roles. The carried `wolfkin-man/unorthodox-melee-3` splash keeps SHA-256 `bbc59544d27875e27bcf31cbdd3ab3ea0edbd91ef15335c20dc12ac2d985c6d4`; only its sheet is missing. The code-only checks verified the prior terminal classification, rejection of ambiguous evidence, two distinct merc locks and an exact carried-PNG trial. Both terminal and fresh preflight showed 65% weekly allowance in the same weekly window. Status: `python3 fair-continuation.py status`.

Fair V2 service `airaider-e0505-merc-vignette-v2-fair-w1.service` started at 15:31:17.319751 UTC, invocation `95405cbb9c1c4af7a7a54c994abdfe42`. The first request at 15:31:19.264729 UTC was the carried look’s missing sheet, with the preserved splash as its second reference. Kernel lock inspection showed E-0505 on slot 0 while E-0506 held slot 2. The second merc worker follows the ordinary probe.

At 15:33:02 UTC, the kernel showed both fair merc locks (slots 0 and 1) and the thrall lock (slot 2) held concurrently. The carried sheet was admitted at 15:32:37.658912 UTC (SHA-256 `c7a8f5da0e3a04fa18654483ac89ab610baf2018d0fcb8f5e12bef404bb88f47`). The native splash touched its edge or divider, so both original PNGs remain on sprite hold and no Luna read ran. Two newly started merc splashes left 1,677 untouched merc IDs at that check. No duplicate splash call occurred.
