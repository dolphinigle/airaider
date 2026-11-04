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

### Input

Add one short, plain **Persona** seed: the outward archetype plus its particular twist, consistent with the merc's personality. Use the survey and art personas as inspiration, not quotas or mandatory labels. For the requested Ryekie-type:

> Persona: loud, sunny musclehead; acts dense, but is actually sharp and reads people well.

Replace the recruit's `First seen as` flavor line with this input; use the same call and keep its skill deals, room, trade and naming fields. Do not change the ability-naming prompt (D-0335). A different golden himbo may still be honestly dim; the supplied individual twist makes that distinction.

### System wording

> You write character cards for a gritty fantasy mercenary game. Plain, concrete words. Copy choice labels exactly. Keep numbers out of prose.

This also resolves the zero-context reader's existing conflict between a blanket number-word ban and literal menu labels such as Two-handed.

### Bio instruction

> bio: introduce who he is now in a sentence under one hundred forty characters. Make the supplied persona and its twist clear through everyday behaviour.

Use the appropriate pronouns. This replaces the origin/enlistment instruction rather than adding another rule. The output is called `bio`; the engine can keep its existing stored backstory field and 140-character validation. No extra AI call.

### Samples from the tested D prompt

- **Ryekie-type:** "Rurik laughs loud, shares his stew, and plays the fool; then he spots the lie in your smile and knows exactly who needs watching."
- **Aloof soldier:** "Cold to strangers, Runa checks every strap and quietly saves the best meal for the few she trusts."
- **Selfish cynic:** "Corvin mocks every noble cause, pockets the coin first, and stays loyal only while the pay keeps coming."

Full rendered prompts, schemas, reader audit and [all compared samples](../../experiments/E-0052-v5-archetype-led-merc-bios-prompt-proposal-lab/samples/comparison.md) are in E-0052.

## Consequences

Await the designer's read. Runtime prompts, schemas, character generation and the approved art table remain unchanged in this proposal pass. If accepted, wire the persona seed and bio field into the existing recruit call, keep GUI/CLI parity, and validate the field against the same fallback rules. Existing bios would stay until separately requested.
