---
id: D-1259
title: Unattended art queues recover automatically and quarantine individual failed assets
status: accepted
date: 2026-12-12
decided-by: codex
supersedes: []
amends: [D-1258]
superseded-by:
evidence: [E-0508]
sources: []
---

## Context

The designer, verbatim: "did you just stop????" / "can u ensure you dont stop like that again until finished?". E-0508's first merc bulk run stopped after fourteen minutes and remained stopped for seventeen hours. One sheet received a provider moderation refusal; its parser required rg absent from the service PATH and turned that local refusal into a global stop. The coordinator reported an active launch without checking sustained progress.

## Decision

Unattended art production uses durable supervision and explicit receipt-based recovery. A completed quality hold, proven provider refusal or ambiguous individual attempt is preserved and quarantined while unrelated untouched assets continue. A refused asset is not retried or rewritten to bypass the refusal. An ambiguous attempt never becomes permission to draw or inspect again.

A recovered process reuses exact completed source roles and vision receipts, or continues a proven never-called role. Unknown attempts stay held. Keep D-1251's one cheap combined vision call per generated version and preserve native art, prompts, references and receipts. Publish only passing media before its registry entry.

Test the refusal classifier and dependencies under the actual service environment before starting paid-in-quota work. Supervise crashes with backoff and persisted progress. Quota waiting follows the official provider reset; authentication, disk and integrity blockers receive an explicit durable status. Such blockers are not called completion. Prevent restart loops and duplicate workers. Do not silently end a remaining queue at an inherited run/window cap.

Report the latest actual completed counts, outstanding work, held assets and next scheduled action. A live process or saved first request proves launch only. Completion of first-attempt processing and completion of game installation are separate facts: held art is never counted as installed.

## Consequences

The existing authorization covers safe continuation of the untouched merc queue and the already-drawn pair awaiting its first read. It does not authorize rerolls, repeated vision checks or clearing quality holds. Thrall bulk remains separately paused. Supervision prevents this known class of silent stop; provider refusals or unavailable credentials can still require intervention and must be reported honestly.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
