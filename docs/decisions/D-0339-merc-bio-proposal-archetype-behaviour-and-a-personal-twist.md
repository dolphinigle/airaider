---
id: D-0339
title: Merc bio proposal: archetype, behaviour and a personal twist
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0052, E-0053, E-0046, E-0048]
sources: []
---

## Context

Designer: "the bios-generating promprt should be changed so it writes like the character archetypes more. Please check the survey-on-lah-and-nikke ones and see the archetype/bios. for example, ryekie bio should explain that he's a "acts like a himbo but actually really smart underneath". propose the prompt first after few experimenst".

The existing recruit call asks for origin and enlistment in fewer than fourteen words. E-0052 compares four variants on six controlled adult fixtures (24 fresh artifacts), through Luna on the Codex subscription. Every reply passed existing field validation. A/B kept origin anecdotes or invented past objects; an explicit persona in C made the intended contrasts clear, but still added past lore. D used `bio` and present-day everyday behavior: all six fixtures read as the intended personality, with no invented past episode. This is the agent's direction read, not a designer quality judgment.

The source pattern is a recognizable outward impression and a specific individual side: see [E-0052's source notes](../../experiments/E-0052-v5-archetype-led-merc-bios-prompt-proposal-lab/samples/source-notes.md). The old census's Ryekie label alone loses the designer's smart-underneath distinction. Some approved art-table himbos even have explicitly innumerate or forgetful twists, so the bio needs the intended seed rather than an expectation that instruction wording will recover it.

## Decision

Designer follow-up: "i think we want both then. a persona, then a bio after. propose what the ideal ones first to me."

Designer correction: "Bio should be things like: A senior hero famous throughout the town for his bravado and skill ? re-propse".

Show **Persona first, Bio underneath**. Persona explains their temperament and particular twist. Bio introduces their role, standing and reputation in the world: a compact character profile. The two fields complement each other.

Designer acceptance: "eh anyways its fine"; "for now"; "please rewrite them to that level, its acceptable for v5."; "rewrite the prompt so they generate these level of texts."

The paired examples below set the accepted v5 quality bar. E-0052 supports the personality direction; E-0053 verifies the paired implementation. Persona and Bio are generated in the existing recruit call, with short style samples steering the archetype and profile tone from the merc's traits and known skills.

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

Each generated field is limited to 140 characters, enough for these approved samples. The single-field origin/enlistment instruction is replaced by the two profile fields; the unrelated found-line and optional word atom leave the prompt. Keep a single call per character.

## Consequences

The recruit prompt writes `persona` then `bio`, each checked independently. Store Bio in the existing backstory field and Persona separately; render both in GUI and CLI, in that order. Old saves and old completed bios remain usable; this change does not regenerate them. The art table, ability naming, mechanics and RNG are unchanged.
