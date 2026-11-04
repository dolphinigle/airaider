---
id: D-0344
title: Character cards show unlabelled Bio then Persona
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0058]
sources: []
---

## Context

Designer approves the latest Persona direction: "yup sounds good". Presentation request: "for the card instead of saying persona: ..., bio: ..., just put <bio> <persona>".

## Decision

Display Bio first and Persona underneath, as plain text without field labels. Use the shared GUI profile component so card/reveal presentations agree, and the same order in the text UI. Older saves with only Bio still show it.

This amends the display order in D-0339. Generation still writes Persona then Bio in the same call, with the D-0343 hook instruction and D-0341 history instruction; no prompt, schema or engine change.

## Consequences

Remove label-only styling. Verify the build and shared rendering, including the old-save case. No AI calls needed.
