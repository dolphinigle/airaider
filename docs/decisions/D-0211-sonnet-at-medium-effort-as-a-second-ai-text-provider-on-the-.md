---
id: D-0211
title: Sonnet at medium effort as a second AI text provider, on the Claude subscription
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

v4's AI text runs on `gpt-6-luna` (D-0124). On seeing it, the designer, 2026-10-25: "what ai did you use for this, gpt-6-sol? if so, you should add sonnet too using this subscription." · "sonnet-medium*" · on hearing it was Luna: "oh yeah luna."

## Decision

Everything in D-0124 stands, plus:
- **v4 can write its AI text with Sonnet at medium effort** as well as with `gpt-6-luna`, switchable by the player (GUI and CLI). Same prompts, same one call per artifact, same engine validation and fallback.
- **Sonnet runs on the designer's Claude subscription**, through the local `claude` CLI (headless print mode with a JSON schema), not a paid API key.

Working (Claude): Luna stays the default until the designer picks; at most 2 Sonnet calls run at once (a 4-core machine); the call log records the provider.

## Consequences

- design/ai.md lists both providers; v4/ARCHITECTURE.md's AI section gains the second transport.
- A side-by-side read of the two providers' text is owed to the designer, so they can pick a default.
