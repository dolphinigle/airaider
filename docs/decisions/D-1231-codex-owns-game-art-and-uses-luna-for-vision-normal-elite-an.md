---
id: D-1231
title: Codex owns game art and uses Luna for vision across all enemy ranks
status: accepted
date: 2026-12-03
decided-by: designer
supersedes: []
amends: [D-1228]
superseded-by:
evidence: [E-0422, E-0436, E-0439]
sources: []
---

## Context

The E-0436 pilot established that the Codex image tool can draw the game's enemy sheets. The designer expanded the run to cover elites and assigned ongoing image work to Codex.

## Decision

The designer, verbatim: “i think with unlimited image generation, we can do (enemy type x archetype x [normal, elite, boss]). only boss has splash. go ahead and draft allt he designs. yes replace haiku with Luna when running on code, pls make and commit this global rule to main.”

“codex (you) will be responsible for image work from now on, so you can recreate it if you need. and the poser too. smae guardrails as before: variety etc”

Each of the 35 authored enemy types has 16 archetypes and three ranks. Each rank gets its own design, poses and sheet. Each boss also gets a splash. Codex runs that previously called for Haiku use explicitly selected subscription `gpt-6-luna`. For vision, attach the actual asset and use medium effort.

## Consequences

The existing 208 normal sheets for the newer types are retained. Production covers 1,472 new sheets and 560 boss splashes. The LOCATION matrix includes the engine's Unknown fallback, for 36 founders across 10 types. Enemy and location draws use the Codex image tool. The designer separately approved one synchronous API draw for the 360-site world map.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
