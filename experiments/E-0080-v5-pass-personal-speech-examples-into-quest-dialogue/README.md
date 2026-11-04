---
id: E-0080
title: v5 pass personal speech examples into quest dialogue
date: 2026-11-05
status: done
type: lab
question: Does the run prompt receive each merc’s existing personality and personal speech example without extra calls?
verdict: Personal speech example now reaches the same run call with Persona, personality traits and speech guide; no extra call.
decisions: [D-0360]
commit: a6d6a496
---

## Question

Designer asks, verbatim:

> did u give the merc personality, sample sentences, etc?

Read-only trace found Persona, personality traits and speech guide included, but personal speechExample was only stored/displayed. Carry that existing field into the existing run call. Cross-check E-0075/E-0079: distinct behavioral hooks and short voice guidance are useful, and sample wording is inspiration for fresh situational lines rather than a fixed catchphrase. Keep the two global style examples; replace one generic instruction and cut decorative run atoms to pay for the added input (AGENTS cheap-model rule).

## Setup

Start a6d6a496. Render actual party/solo requests with authored profile metadata and assert the personal sample survives in the rendered user input, plus an old request with that optional field omitted. Full CLI render and zero-context audit. Typecheck and focused existing AI tests; no new unit test for this small plumbing change, no model/API calls or UI/gameplay changes. Run render.mts using v5/node_modules/.bin/tsx.

## Result

Actual engine-generated party and solo requests carry the authored stored Persona, speech guide and speechExample through to rendered user input. Render assertions verify the data flow and unchanged gameplay RNG; an old request without the optional example also renders. All three full prompts saved. Independent reader understood every field and distinguished individual voice example from the two global style examples, with no blocking ambiguity.

Runtime still has one run call and the existing recruit call; no model/API calls for this change. No new UI or gameplay behavior, no redraw or save regeneration. Existing typecheck and 30 focused AI/dialogue tests pass.

Known limit: the placeholder actor is selected at the actual check, so a generic actor line cannot reliably express one specific merc's personal voice beforehand. This change passes the requested metadata; it does not claim to solve that separate limitation or establish better live output.

## Verdict

The personal example was missing from the run input and is now included, using fresh situational replies rather than a repeated catchphrase. No separate AI call is needed. D-0360 records the implementation refinement.

## Next

Continue designer playtesting. D-0357 remains separate; no additional prompt sweep requested.
