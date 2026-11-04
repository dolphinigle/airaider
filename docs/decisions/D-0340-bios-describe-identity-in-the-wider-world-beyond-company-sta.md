---
id: D-0340
title: Bios describe identity in the wider world beyond company status
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0053, E-0054]
sources: []
---

## Context

Designer: "the "now held captive by the company" is bad. i think thats derivable from trait that theyre a captive."

E-0053's Viggo profile repeated exactly that state. The recruit prompt explicitly introduced him as a captive held prisoner by the company, so it fed the model redundant UI information as writing material. E-0046 establishes that inputs drive the output.

## Decision

Amend D-0339: Bio adds established identity in the wider world—occupation, standing or reputation. The UI already owns current captive/company status.

Use the same neutral character-card introduction for mercs and captives, and describe the room preference neutrally. Keep captive state in the engine/UI; omit it from the writing input where it has no choice to guide. Replace the existing Bio instruction with the established-identity wording. Preserve Persona then Bio, the style samples, character limits and one call per artifact.

## Consequences

The fix addresses input-driven repetition across character profiles, not a filter for one rejected sentence. No engine, save, UI or extra AI-call changes. Old completed profiles are not rewritten by this prompt change.
