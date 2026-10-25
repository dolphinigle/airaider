---
id: D-0247
title: "The shipped game runs its AI through our own server; players buy AI tokens"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

The prototype calls `gpt-6-luna` through a local proxy (`v4/server/main.ts`) on the developer's own OpenAI key (D-0124). A Steam release has to settle who pays for each player's AI calls. The designer, 2026-10-25, while setting the Steam Early Access goal: "for steam the ideal scenario is: we create a server and a currency, e.g., ai tokens. players can buy ai tokens. then our server acts as the ai server proxy to say openai etc."

## Decision

- **The shipped game sends every AI call through our own server**, which proxies to the model provider (OpenAI today). The game client never holds a provider key.
- **Players spend an in-game currency, AI tokens, on AI calls, and can buy more.**

## Consequences

Open, for the Grand Plan (docs/grand-plan.md):
- **Paying on Steam:** Valve requires in-game purchases in a Steam game to go through Steam's own payment flow (Steamworks microtransactions, ISteamMicroTxn), with Valve's cut.
- **Sizing:** a token's price against the real cost of each call kind (recruit, abilities, quest card, run lines, images), any free allowance in the box price, and what happens when a player runs out (the offline fallback text the prototype already has).
- **Steam's AI disclosure:** live-generated content needs the Content Survey disclosure and guardrails against illegal output (moderation on our server).
- **Operations:** the server needs accounts tied to Steam IDs, rate limits, abuse protection, uptime and cost monitoring.
- The engine already keeps the AI behind one provider seam (`AiPrompt` → provider), so the client only swaps the proxy URL.
