---
id: E-0499
title: Receipt aware natural image quota reset continuation for merc and thrall queues
date: 2026-12-11
status: running
type: lab
question: Can the approved remaining image queues continue after a verified natural daily reset without duplicating any draw or expanding their scope?
verdict: Continuation published fourteen looks; all outputs retained and queue held for the designer's no-regeneration table revision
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

The three merc refusals match the provider's explicit daily reset and have no image. At initial capture, all 1,743 unstarted source directories were absent and none of the 1,746 pending IDs overlapped installed canonical art. Original runtime and helper bytes match the launch. The live catalog and registry have legitimately advanced, so they are not substituted into frozen art instructions.

The original E-0499 service started at 08:40 UTC, but its 20-second app-server handshake timed out before any source claim or image request. Both quota snapshots were unavailable, not evidence of an exhausted allowance. All six startup receipts and the original merc-cohort.json remain unchanged. A later read-only initialization took 58.071 seconds, then returned 29% used /71% remaining in the same weekly window. The reader now allows 120 seconds for initialization and 35 seconds for the meter read, handles fragmented JSON-RPC frames, and distinguishes unavailable, exhausted, changed-window and blocked-usage outcomes.

A matching user-systemd preflight at 10:42:55 UTC verified 71% remaining and ordinary usage allowed. The V2 rearm captures the exact original 1,746 IDs and source-role ceiling, all six zero-attempt startup hashes and the unchanged renderer. It retains the same first daily window. The old elapsed timer is disabled; airaider-e0499-merc-v2-w1.timer is scheduled for 10:44:55 UTC /17:44:55 WIB with service Restart=no. Native evidence will live in raw/merc-v2/window-1 through window-4, while inventory includes both V1 and V2. The V1 code remains in commit 777a02b8f. Exact hashes and live timer state are in merc-handover.md and merc-resume.py status.

## Verdict

Thirteen zero-provider tests passed, including slow/fragmented quota reads, distinct meter failures, zero-attempt rearm proof, refusal proof, source preservation, reset boundaries, both inventory versions, periodic checkpoints and media-first publication. The original frozen-renderer preparation smoke test remains valid. The bounded approved continuation ran and its terminal image progress is recorded below. This changes no art instructions, expands no cohort and spends no API key or reset credit.

## Current hold

The V2 first window ended at 12:00:27 UTC on December 11 with 55 claimed looks: 14 published, 39 sprite holds, one source pair awaiting its first review and one explicit provider moderation hold. It retained 108 native images from 109 requests and 31 combined review receipts.1,691 IDs remain untouched with absent source directories and zero installed overlap. The later D-1254/E-0501 table-only revision leaves the service stopped with its existing durable stop marker and no next timer. Exact terminal/publication hashes and per-ID exceptions are curated in merc-handover.md. No image or vision call was made during the hold audit.

## Next

Keep current art and frozen evidence. Any later authorized first-attempt continuation needs a fresh capture of the 1,691 untouched IDs and the reviewed revised table; table changes alone never restart production or redraw existing art.
