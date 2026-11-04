---
id: D-0341
title: Bios summarize the character's life up to now
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0053, E-0054, E-0055]
sources: []
---

## Context

Designer: "thats also terrible. bio should be about what they has been up until now."

The E-0054 sample turned a former knight into a renowned tailor by stitching known skills into a public-reputation description. That missed the requested account of the person's life. The prior interpretation of Bio as only present standing/reputation was too narrow.

## Decision

Persona stays temperament and individual twist. Bio is a compact account of the character's life so far: what they have spent their life doing and the experience that brought them to the present. Their former trade anchors a coherent background. Current game labels such as captivity remain in the UI (D-0340).

The designer reviewed the ideal examples and approved implementation: "ok fix the instruction to be a noun phrase introduciotn then for both persona and history".

### Voice and sentence form

Designer: "i think the tone for second wrong is wrong, the "hea has xxx". should be like first like "A ..." i dont know what this is called first person ro smth?"

Use a noun-phrase introduction beginning with "A…" or "An…" for **both Persona and Bio/history**, as in a character profile. This is not first-person narration; first person uses I/we. The introductory noun phrase can carry the person's career and experience through a relative clause.

### Household knight

**Bio:** A household knight who spent his career escorting envoys and leading patrols along the border.

### Veteran hero

**Bio:** A veteran hero who spent his career defending the town, leading daring rescues and training younger fighters.

These are the reviewed ideal examples, not AI output. They show a life spent doing something, rather than inventing a new occupation to account for each known skill.

## Prompt direction

> persona: a short noun-phrase introduction beginning "A" or "An", describing their archetype and individual twist, fitting the traits.
>
> bio: a short noun-phrase introduction beginning "A" or "An", rooted in their former trade and life up to now.

Replace the old instructions and Bio examples; keep the neutral writing inputs from D-0340. No extra rules, AI calls or phrase filters.

## Consequences

Apply this wording and the matching history examples in the existing recruit call. Preserve Persona/Bio separation, one call per artifact, independent validation, and GUI/CLI parity.
