---
id: D-1251
title: Every generated art asset gets one combined vision call for metadata and quality
date: 2026-12-10
status: accepted
decided-by: designer
supersedes: []
amends: [D-1231]
superseded-by:
evidence: [E-0484, E-0485]
sources: []
---

## Context

The offline merc workflow separately read height, two effects montages and visual quality. A single asset's relevant image views and questions can be supplied together. E-0484 measured repeated model overhead. E-0485 implements one combined read.

## Decision

The designer, verbatim: "so the effect / height prompt should, in the same prompt, also do the check, instead of two separate prompts" / "psl record this principle too, multiple calls for the above is VERY dumb." / "ensure that future works on making images etc do them in one vision call" / "eg when we continue making more enemy sprites later" / "or when replace building images".

Every generated asset version receives one combined vision call covering its relevant metadata, measurements and quality. This applies to mercs, enemies, bosses, buildings, locations, icons and other future image work. Use explicit subscription Luna medium. Prepare the relevant ruler, effects grid, clean art and final presentation views together before the call. Return their answers in one simple structured response.

Code performs file, geometry and schema validation. Preserve original uncut images, prompts, specs and the combined receipt. Reuse an already-completed result only when its inspected inputs and relevant check policy match. Changed art receives a fresh per-version call. Deferred checks keep an explicit pending status. A malformed or incomplete answer remains held for recovery.

For the current merc production pass, sprite height, effects and sprite quality share that call. Splash and face visual review is deferred by the designer's specific instruction in D-1250.

## Consequences

Future image workflows budget and record one vision request per asset version. Art handovers and builders follow this rule before adding any new review call. Existing multi-call paths are consolidated when they are used for further production. E-0485 records correctness and measured usage for mercs.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
