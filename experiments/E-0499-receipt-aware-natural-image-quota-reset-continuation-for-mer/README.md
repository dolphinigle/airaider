---
id: E-0499
title: Receipt aware natural image quota reset continuation for merc and thrall queues
date: 2026-12-11
status: running
type: lab
question: Can the approved remaining image queues continue after a verified natural daily reset without duplicating any draw or expanding their scope?
verdict: Ten offline guard tests passed and the bounded natural-reset continuation is armed; actual generation pending
decisions: []
commit: 80fd360d0
---

## Question

The designer authorized the full merc queue in E-0492 and subsequently approved the bounded thrall pilot in D-1253. The image backend refused work with usage_limit_reached in a 1,440-minute image window while the ordinary weekly account meter still showed 72% remaining. Preserve that distinction and finish authorized work when normal provider availability returns, without consuming reset credits, using another account or falling back to the paid API.

## Setup

Actual image-tool responses in both queues name reset epoch 1796976515: 2026-12-11 08:08:35 UTC / 15:08:35 WIB. No request before that reset. The thrall pilot has its own once-only continuation at reset plus 60 seconds, retaining the same reviewed eight fresh looks and two stock comparisons. One refused request plus at most sixteen new source calls stays within the designer's twenty-request pilot cap; no new actor or reroll is added.

For mercs, continue only the original E-0492 allowlist and immutable renderer. Capture 1,743 never-started IDs plus three explicit refused splash requests with no image, candidate, generated session or indeterminate receipt: southerner-man/dual-wield-3, orc-man/firearm-2 and northerner-woman/polearm-3. Total 1,746 pending looks and at most 3,492 unique missing source roles. First normal merc probe starts no earlier than 08:40 UTC, giving the small thrall pilot a head start. Preserve all completed artifacts, source holds, quality holds, previous attempts and installed art.

The finite merc controller may wait through at most four advertised natural daily windows while completing that exact remaining set. At most one first probe per advertised reset; no recurring pre-reset polling draws, weekly-reset continuation, forced reset, credit spending or scope expansion. Invalid or non-advancing reset metadata, source changes, unknown provider outcomes, disk guard, or duplicate claims stop rather than redraw. Each admitted generated version gets at most one combined Luna medium sprite read after code gates. Publishing stays media-first under the shared locks.

Sol implements the isolated wrapper and code-only tests. No provider call occurs in tests. Source-role budgets, request/refusal counts and account meter readings remain separate.

## Result

The three merc refusals match the provider's explicit daily reset and have no image. All 1,743 unstarted source directories are absent and none of the 1,746 pending IDs overlap installed canonical art. Original runtime and helper bytes match the launch. The live catalog and registry have legitimately advanced, so they are not substituted into frozen art instructions.

## Verdict

Ten zero-provider tests passed, including explicit refusal proof, source preservation, duplicate claims, reset boundaries, future inventory, periodic checkpointing during holds, and media-first publication. A frozen-renderer preparation smoke test also passed without a model call. The single persistent airaider-e0499-merc-w1.timer is enabled for December 11 at 08:40 UTC / 15:40 WIB; its service has Restart=no and no invocation yet. See merc-handover.md for the captured hashes, exact refusal receipts and status command. This handles natural provider availability for existing authorized work; it does not authorize more images or new image variants.

## Next

Observe the scheduled first ordinary probe, retain continuation lineage and terminal summaries, and verify actual media-first publication. Provider generation and publication remain pending; no new images were generated while preparing or testing the controller.
