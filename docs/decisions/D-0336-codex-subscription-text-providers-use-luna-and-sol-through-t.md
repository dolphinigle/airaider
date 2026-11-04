---
id: D-0336
title: Codex subscription text providers use Luna and Sol through the CLI
status: accepted
date: 2026-11-04
decided-by: codex
supersedes: []
superseded-by:
evidence: [E-0050]
sources: []
---

## Context

Designer: "pls add a nwe option for the AI model: it has a luna (via api token), sonnet, and hiaku right? can you add some that works via subscription of codex? what models do you suggest?"

The local Codex CLI is logged in using ChatGPT. Its current catalog lists gpt-6-luna and gpt-6.1-sol. Official OpenAI documentation describes [saved CLI authentication and structured JSON output](https://learn.chatgpt.com/docs/non-interactive-mode), [Luna and Sol model roles](https://learn.chatgpt.com/docs/models), and [instruction-file overrides and required ChatGPT login](https://learn.chatgpt.com/docs/config-file/config-reference). Findings cross-check: E-0046 shows input controls naming more than prompt wording; E-0040 shows schema/transport failures need usable error messages. Keep existing prompts, engine checks and one call per artifact.

## Decision

- Add `codex-luna` (gpt-6-luna, low effort) and `codex-sol` (gpt-6.1-sol, low effort) to both GUI and CLI. Luna is the efficient everyday suggestion; Sol is the stronger alternative. These are transport/model choices under the designer's request.
Designer approval of the specific options: "yes luna via codex and sol via doex implement".

- Run one ephemeral `codex exec` per artifact in its own temporary directory, with the existing JSON schema and game prompt as the model instruction file, isolated user configuration, shell and subagents disabled, and ChatGPT login required. Remove API-key environment variables; never fall through to API billing.
- Share a two-process cap across both Codex options. Count calls as subscription usage in the existing AI log. Failed calls keep the engine fallback, as before.
- Luna API remains the default. Codex is explicitly selected; it is not automatically chosen simply because the CLI is installed.

## Consequences

Update `docs/design/ui-ai.md`, both UIs, and the affected AI transport checks. Verify offline with fake transports and AI blocked in browser checks. No engine or balance rule changes.
