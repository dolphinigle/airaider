---
id: D-0359
title: Quest dialogue uses hashed selection and validated phase fallbacks
status: accepted
date: 2026-11-05
decided-by: codex
supersedes: []
superseded-by:
evidence: [E-0078, E-0079]
sources: []
---

## Context

D-0358 accepts sparse short merc dialogue, including interjections. Presentation must not perturb deterministic combat or check outcomes. E-0078's restrictive punctuation schema improved length conformance but produced awkward writing; shape checks alone do not establish voice. Existing architecture uses hashed presentation deals and independent field fallbacks in one call per artifact.

## Decision

- Choose earlier speaking nodes by a hash of seed, quest ID and node index, plus the final node, rounding half upward. Store the selected node dialogue on the run. Do not consume gameplay RNG.
- The existing departure call writes only selected before/result phases using party names, Persona, optional speech guide and personality traits. Checks use an `actor` placeholder resolved to the actual performer; terminal failure is distinguished from continuing failure. One artifact/call, no extra calls per encounter or rewrite pass.
- Validate speaker IDs, phase bounds, short-utterance length and actor-first result attribution. A bad phase keeps its neutral engine fallback. Brief interjections/fragments are valid. Do not impose E-0078's punctuation schema in runtime or silently rewrite model text.
- Deliver typed speech events before attempts and after actual outcomes; only living participants speak, with one bubble per moment when alone. Late replies do not rewrite completed nodes. Retreat/wipe use short outcome-aware fallbacks rather than victory dialogue.
- Old saves gain neutral dialogue lazily. Old queued narrative requests retain their existing prompt/application path. Optional profile speech fields preserve Bio/Persona and need no forced regeneration of existing mercs.
- GUI displays opaque readable bubbles above actual actors, clamps edge bubbles to the stage, and pauses their readability timer independently of the combat clock. CLI attributes the same events and records them in the run log. Full merc details show voice guidance/sample; compact cards retain Bio/Persona.

## Consequences

Gameplay numbers, rolls and seeded unit generation remain unchanged. AI off and invalid replies still produce short dialogue. Generated voice quality remains model-dependent; this introduces no semantic AI judge. D-0357 discovery/reveal continuity remains unresolved. E-0079 verifies actual CLI/GUI and compatibility, without further model spend.
