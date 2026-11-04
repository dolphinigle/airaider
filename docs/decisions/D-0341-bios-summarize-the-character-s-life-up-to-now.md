---
id: D-0341
title: Bios summarize the character's life up to now
status: proposed
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0053, E-0054]
sources: []
---

## Context

Designer: "thats also terrible. bio should be about what they has been up until now."

The E-0054 sample turned a former knight into a renowned tailor by stitching known skills into a public-reputation description. That missed the requested account of the person's life. The prior interpretation of Bio as only present standing/reputation was too narrow.

## Proposed interpretation for review

Persona stays temperament and individual twist. Bio is a compact account of the character's life so far: what they have spent their life doing and the experience that brought them to the present. Their former trade anchors a coherent background. Current game labels such as captivity remain in the UI (D-0340).

Review ideal text first, following AGENTS.md; do not tune another prompt or run a new lab before the designer has read these examples.

### Household knight

**Bio:** A household knight who spent his career escorting envoys and leading patrols along the border.

### Veteran hero

**Bio:** He has defended the town for years, earning his fame through bold rescues and training younger fighters.

These are ideal drafts, not AI output. They show a life spent doing something, rather than inventing a new occupation to account for each known skill.

## Candidate prompt direction

> bio: a short account of their life up to now, rooted in their former trade: what they have spent their life doing and where it has taken them.

The examples and exact wording await the designer's read. Runtime prompt is unchanged in this proposal pass.

## Consequences

Once the intended writing is agreed, replace the old Bio instruction and update its style samples in the same existing call. Preserve Persona/Bio separation, one call per artifact, independent validation, and GUI/CLI parity.
