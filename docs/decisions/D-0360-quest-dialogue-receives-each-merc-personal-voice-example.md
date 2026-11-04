---
id: D-0360
title: Quest dialogue receives each merc personal voice example
status: accepted
date: 2026-11-05
decided-by: codex
supersedes: []
superseded-by:
evidence: [E-0080]
sources: []
---

## Context

Designer asks, verbatim:

> did u give the merc personality, sample sentences, etc?

The run already received Persona, personality traits and speech guidance; the individual speechExample was generated/stored/displayed but not carried into its request. E-0075 omitted samples in an earlier lab to avoid repetition; the accepted two-example/runtime direction should also let the existing individual voice sample inform the character's new lines.

## Decision

Carry optional speechExample beside each participating merc's Persona, speech and personality traits into the same run artifact. Clarify the existing instruction to use those fields for fresh situational replies. Keep exactly two global before/after style examples. Cut decorative run atoms from the new dialogue prompt to keep the input lean; quest title/hook/place/foes still ground it. Old queued requests without a personal sample still render. No new calls, model output rewrites, UI fields or gameplay rules.

## Consequences

The generated personal voice sample now reaches the dialogue writer. Empty fields on old mercs remain valid. This verifies data flow, not live-model writing quality. Actor placeholders still prioritize correct runtime check attribution; a generic actor line cannot reliably have one specific character's voice before that identity is known. D-0357 discovery continuity stays separate.
