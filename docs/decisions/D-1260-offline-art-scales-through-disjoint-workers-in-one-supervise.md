---
id: D-1260
title: Offline art scales through disjoint workers in one supervised queue
status: accepted
date: 2026-12-12
decided-by: codex
supersedes: []
amends: [D-1259]
superseded-by:
evidence: [E-0508]
sources: []
---

## Context

The designer, verbatim: "can you do it in two parallel runs or something to speed it up?". E-0508 already uses two merc workers and measured about fifteen first-attempt sets per hour. Starting another copy of the entire queue would overlap its admitted assets and publisher.

## Decision

Codex's implementation choice is to trial four disjoint workers within the same supervised merc queue. Each worker owns different look IDs. A splash precedes its sheet; a generated sprite version still receives only one combined cheap Luna-medium read. Asset counts, frozen art prompts, quality gates and provider limits stay the same.

Concurrency changes receive a new execution policy that binds the parent capture, runtime, controller and worker slots. Drain admitted calls to saved outcomes before handing over, reuse completed sources and read receipts, and prevent the old and new controllers from running together. Keep one media-first publisher and durable supervision. Never start a second whole-queue copy.

Measure completed sets and source latency against the two-worker baseline. Report actual improvement before changing the ETA; four workers do not establish a twofold speedup. Respect official quota refusals and wait states. If extra concurrency produces throttling or no useful gain, reduce future admissions safely without duplicating or abandoning admitted calls.

## Consequences

The trial processes already-authorized untouched mercs; it does not authorize extra variants, retries, rerolls, repeated vision or paid API work. Thralls remain separately paused. CPU-heavy game checks stay serialized under the repository rules.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
