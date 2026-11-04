---
id: E-0055
title: v5 noun-phrase introductions for persona and history
date: 2026-11-04
status: done
type: lab
question: Do Persona and Bio/history use the approved A/An noun-phrase form and preserve a coherent life-so-far description?
verdict: Both live profiles use A/An noun-phrase introductions for Persona and History; checks pass.
decisions: [D-0341]
commit: 65565851
---

## Question

The designer approved noun-phrase introductions for both Persona and History. Update the existing prompt and samples. Findings cross-check: E-0053 supplies the paired structure; E-0054 keeps redundant current status out of writing inputs. The new Bio direction summarizes life up to now, anchored in former trade, instead of treating known skills as new occupations. Keep the v5 quality bar and small loop.

## Setup

Render the runtime prompt and five recruit variants; zero-context field reader before judging output. One fresh starter and one captive on approved Codex Luna, no API key. Existing focused AI tests and production build. No schema, engine, GUI or CLI changes.

## Result

- Replaced both field instructions with explicit A/An noun-phrase wording. History now targets life up to now, rooted in former trade; the two style examples use matching career-history introductions. Neutral inputs and existing schema/limits stay unchanged.
- Rendered runtime prompts with `npm --prefix v5 run -s cli -- prompts --seed 7`. Five full recruit variants in `prompts/`, 1,276–1,766 characters for these fixtures. A zero-context reader explained every input/output and confirmed the requested grammatical form is unambiguous; relative clauses fit the noun-phrase introduction.
- Two fresh calls on approved Codex Luna (starter + captive), using `check.mts --live --case starter,captive`, passed engine field checks and the offline A/An form assertion for both fields. No API-key spend; no runtime retries or extra verification calls. [Outputs](samples/live-135496.json).
- `npm test -- ai.test.ts`: **25 focused AI/UI tests passed**. Production build passes. No engine or UI changes.

Actual captive sample:
- Persona: "A sharp-eyed, sociable optimist who still sees a way through every bad bargain."
- History/Bio: "A former tournament knight who left the lists to mend clothes, win friends, and find a better road."

This is a small form/field check, not a prose-quality score; the model still draws history details from its supplied work skills.

## Verdict

Ship the requested noun-phrase form for both fields and life-so-far history instruction. D-0341 is accepted; preserve the designer's v5 quality bar and await playtest feedback.
