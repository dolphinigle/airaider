---
id: D-0343
title: Persona adds a distinctive character hook beyond the trait list
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: [D-0342]
superseded-by:
evidence: [E-0057]
sources: []
---

## Context

Designer: "no more like the persona isnt a list of personalities is what i meant. list of persoanlity is already in the trait. this is more like somethign that ISNT in the list".

The agent proposed a distinctive hook beyond the traits, with "Acts like a himbo, but is actually really smart underneath" and "Treats every conversation like a business negotiation, even when flirting" as examples. Designer: "yup sounds good. design the prompt then give me examples after you found one that you think works".

## Decision

Persona adds a distinctive character concept beyond the trait list: a particular way of acting, relating to others, or a surprising facet. The traits ground it; the writing adds information rather than restating them. The Ryekie example is a surface himbo persona with unexpected intelligence underneath. This is not a list of adjectives or another trait roll.

E-0057 selects this Persona instruction: "persona: one specific pattern in how they act or relate to people, adding character beyond the listed traits." Replace the old descriptor-list instruction and samples in the existing recruit prompt. Preserve the separate History/Bio instruction: an A/An noun-phrase introduction rooted in former trade and life up to now (D-0341). Keep neutral inputs, 140-character fields, one call per artifact, independent validation and existing GUI/CLI display. Supersede D-0342's descriptor-list interpretation; no new taxonomy, mechanics, schema or generation pass.

## Consequences

Show actual model output from the selected prompt. Small offline labs can compare directions; no runtime AI verification or retry loop. Existing completed profiles remain as generated until separately requested.
