---
id: D-0430
title: A Material's reveal call picks its non-wild found qualities from an engine deal
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0429]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The S1 forge build (D-0429) made the `material` AI call word a Material only: the engine rolled every found quality and the call gave a name and a line. The living spec says otherwise: [mercs.md](../design/mercs.md) ("A Material is identified with the same picker as mercs (D-0299, D-0304) ... one is completely random; the AI picks the rest from an engine deal ... Without the AI, the engine's deal stands") and [ui-ai.md](../design/ui-ai.md) (the Reveal row picks from the deals; "the AI's picks land while ... a Material: before it is forged"). The old relic reveal's value deal (`P.ai.relicDeal`) went with the relic Unknown and nothing replaced it for Materials. A review of stage S1 caught the gap. This record brings the build back to the spec; it amends D-0429's AI bullet ("`material` words a Material") and changes no design.

## Decision

- **The wild quality is the first found one** (`Material.qualities[0]`, whose group is already drawn at random); it is shown to the model as a fact and never changes.
- **Every other found quality gets a value deal** of `P.ai.materialDeal` values from its own group (placeholder 3), the engine's value first, the rest hashed from the seed, the Material's id and the group (no `s.rng`). The deal lives on the request, not in state.
- **The model picks one value from each deal**, then names the Material and writes its line. A pick off its deal keeps the engine's value (the usual field check).
- **Picks land while the Material is held:** forging or selling it removes it, so a reply after that finds nothing to change (the forged relic has its own `forge` call). A pick changes the quality's value only; its group and star stay. When the Material still carries its fallback name, the name follows a changed lead value.
- **Old saves:** none to migrate (old material requests are already dropped by D-0429's migration; a request without deals reads as no picks).

## Consequences

The Material reveal works like the merc and the old relic reveal: the engine's deal stands with the AI off, and with it on the model's picks shape the find before the player forges it. Code: `materialRequest` and `applyFind` in `v5/src/engine/text/ai.ts`, the prompt in `v5/src/ai/prompts/material.ts`, `P.ai.materialDeal`. ARCHITECTURE's AI table and pick rule follow. The design pages already say this and stay as they are.
