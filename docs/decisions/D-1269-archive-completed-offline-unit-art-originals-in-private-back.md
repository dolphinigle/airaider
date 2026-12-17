---
id: D-1269
title: Archive completed offline unit art originals in private Backblaze B2 storage
status: accepted
date: 2026-12-15
decided-by: codex
supersedes: []
amends: []
superseded-by:
evidence: [E-0451, E-0508, E-0529]
sources: []
---

## Context

The designer, verbatim, "ok sounds good. tell me what to do i want u to do most of the work, in paritcular, designing so future ai work knows how to use this etc". The assets repository already delivers game images as WebP. The cost of keeping full-size first attempts on the development machine grows with every run. D-1251 and D-1258 preserve the original uncut images and exact inputs.

## Decision

Use a dedicated private Backblaze B2 bucket for original PNGs from completed offline jobs. Keep game delivery on GitHub. Use the [art archive procedure](../../tools/art-archive/README.md) to plan from successful source receipts, store distinct bytes by SHA-256, read back the objects and publish a portable manifest. Limit access to the art prefix with a separate application key kept outside the repository. Keep source receipts, specs and prompts locally. Worker logs, credentials and arbitrary raw directories stay outside this archive.

## Consequences

Agents can restore the exact source from the manifest before a replay. A restore never requests another draw or vision call. Preserve failed art and the status of every hold. A plan or upload alone never frees local space. Reclamation is a separate operation after a successful restore test, with explicit scope and authorization. No cloud access is required to build or play the game.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
