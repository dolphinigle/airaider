---
id: E-0056
title: v5 compact descriptor personas with noun-introduction history
date: 2026-11-04
status: done
type: lab
question: Does Persona use compact comma-separated descriptors while History keeps the A/An life-so-far introduction?
verdict: Persona uses compact personality descriptors; History keeps its A/An life-so-far introduction.
decisions: [D-0342]
commit: 65565851
---

## Question

The designer wants Persona to read like "calm, ...", while history keeps its noun introduction. Findings cross-check: E-0055 demonstrated that instruction and sample form drive the output; replace both for Persona, preserve History. Keep the accepted v5 quality bar and a small check.

## Setup

Render runtime prompts and all five recruit variants; zero-context field reader before evaluating output. One starter on approved Codex Luna, no API key; existing AI tests and production build. No runtime filter or extra AI call.

## Result

- Replaced Persona's A/An sentence instruction and both Persona examples with short comma-separated descriptors. History instruction and examples stay unchanged.
- Rendered the runtime prompt and all five full recruit variants. A zero-context reader explained every input/output and confirmed the two field forms are clear; final wording explicitly says personality descriptors. Final renders are in `prompts/`.
- The initial single starter check produced role labels ("steady-eyed butcher, patient hunter, greedy for spoils"). Tightened the same instruction from archetype/phrase wording to "list of personality descriptors"; no extra rule or call in the runtime path. Initial output is retained in [live-135496.json](samples/live-135496.json); initial renders in raw/initial-prompts.
- One fresh captive on the final wording passed engine field checks and the offline form check:
  - Persona: "keen-eyed, warm-hearted, buoyant, disarmingly candid"
  - History/Bio: "A former Hospitaller knight who mended gear, rallied weary comrades, and still expects better days ahead."
- Final output: [live-135497.json](samples/live-135497.json). Both checks used approved Codex Luna subscription login, no API key. The sample supports the requested form; it is not a broad prose-quality guarantee.
- **25 focused AI/UI tests passed**; production build passes. No schema, engine, UI or validation changes; no new runtime filter or generation pass.

## Verdict

Ship the descriptor Persona instruction and matching examples. Bio/history keeps its noun introduction and life-so-far purpose. Old completed profiles stay as generated.
