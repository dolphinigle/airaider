---
id: D-0124
title: "v4 game AI model: GPT-6 Luna for every call"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0013]        # experiments behind it, e.g. [E-0002]
sources: [archive/v3/AI_PROVIDER.md §three tiers]   # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The E-0013 writer lab ran on gpt-5-mini. Claude picked it from the stale benchmark section of the archived v3 `AI_PROVIDER.md` instead of that doc's current tier table, where v3 had already moved every player-facing call to GPT-6 Luna (it beat gpt-5-mini blind at about a quarter of the cost). v4 had no model policy of its own.

The designer, 2026-10-24: "pls change (permanently), use gpt 6 sol the chepaest model instea dof gpt 5 mini. they cost almost the same. whatever made you use gpt 5 mini change the documenta nd fix it", then "(do verify they cost almost the same)".

Verified prices per million tokens, input / output (v3 AI_PROVIDER.md; llmgateway.io changelog; the OpenAI pricing page refused the fetch):
- GPT-6 Luna: $0.10 / $0.50, **the cheapest**;
- gpt-5-mini: $0.25 / $2.00;
- GPT-6 Sol: $2.00 / $10.00, 8× gpt-5-mini on input.

So the cheapest model, the one that costs about the same as gpt-5-mini, is Luna, not Sol. Claude applied the designer's intent ("the cheapest") and flagged the name.

## Decision

- **Every v4 AI call uses `gpt-6-luna`**: quest cards, quest lines, foe flavors and names, recruits, and the mechanical picks.
- Labs that call OpenAI use it too. GPT-6 has no `minimal` effort; send `low`.
- Sonnet remains the Claude-side stand-in only where a lab runs through agents (Opus-only-agents rule).
- A model change is a new decision that supersedes this one. Nobody reads a model choice out of `docs/archive/`.

## Consequences

- The model lives in design/ai.md and CLAUDE.md; E-0013's lab defaults to Luna.
- If the designer really meant Sol (the strongest, about 20× Luna), supersede this decision.
