---
id: D-0339
title: Merc bio proposal: archetype, behaviour and a personal twist
status: proposed
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0052, E-0046, E-0048]
sources: []
---

## Context

Designer: "the bios-generating promprt should be changed so it writes like the character archetypes more. Please check the survey-on-lah-and-nikke ones and see the archetype/bios. for example, ryekie bio should explain that he's a "acts like a himbo but actually really smart underneath". propose the prompt first after few experimenst".

The existing recruit call asks for origin and enlistment in fewer than fourteen words. E-0052 compares four variants on six controlled adult fixtures (24 fresh artifacts), through Luna on the Codex subscription. Every reply passed existing field validation. A/B kept origin anecdotes or invented past objects; an explicit persona in C made the intended contrasts clear, but still added past lore. D used `bio` and present-day everyday behavior: all six fixtures read as the intended personality, with no invented past episode. This is the agent's direction read, not a designer quality judgment.

The source pattern is a recognizable outward impression and a specific individual side: see [E-0052's source notes](../../experiments/E-0052-v5-archetype-led-merc-bios-prompt-proposal-lab/samples/source-notes.md). The old census's Ryekie label alone loses the designer's smart-underneath distinction. Some approved art-table himbos even have explicitly innumerate or forgetful twists, so the bio needs the intended seed rather than an expectation that instruction wording will recover it.

## Proposed decision

Designer follow-up: "i think we want both then. a persona, then a bio after. propose what the ideal ones first to me."

Designer correction: "Bio should be things like: A senior hero famous throughout the town for his bravado and skill ? re-propse".

Show **Persona first, Bio underneath**. Persona explains their temperament and particular twist. Bio introduces their role, standing and reputation in the world: a compact character profile. The two fields complement each other.

These paired samples are current drafts for the designer, not outputs from E-0052. That lab supports the personality direction; it did not test the new paired format. Review the ideal examples before writing or testing another runtime prompt.

### Ryekie-type

**Persona:** A loud, affectionate show-off with a sharp mind nobody expects.

**Bio:** A veteran mercenary famous throughout the town for his bravado and skill.

### Stern protector

**Persona:** A stern perfectionist who struggles to say anything kind, but always notices who needs looking after.

**Bio:** A former royal guard widely respected for her discipline and flawless swordsmanship.

### Selfish cynic

**Persona:** A charming, selfish opportunist who treats every cause as somebody else's business.

**Bio:** A seasoned border guide with a reputation for finding safe roads and charging dearly for them.

### Intended shape

- Persona: a short sentence, around a dozen to twenty words.
- Bio: a short profile sentence introducing their role, standing or reputation.
- Both appear on the character card and are written in the existing recruit call. The bio gives their public identity; the persona gives the personal read.
- Keep the existing skill deals, room, trade and naming tasks. Leave ability naming alone (D-0335). Use archetypes as inspiration, not quotas.

The precise prompt and output limits follow the designer's read of these ideals. The earlier 140-character single-bio recommendation is replaced by this paired proposal; it is not a constraint on the draft examples.

## Consequences

Await review of the paired examples first. Runtime prompts, schemas, character generation and the approved art table remain unchanged. If the designer likes this direction, test a concise prompt that writes both fields in the existing single recruit call, then implement the accepted format in GUI and CLI. Existing bios would stay until separately requested.
