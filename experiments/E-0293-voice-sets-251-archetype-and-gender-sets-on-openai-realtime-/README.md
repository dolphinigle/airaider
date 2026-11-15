---
id: E-0293
title: voice sets: 251 archetype and gender sets on OpenAI realtime mini (D-0761 option A)
date: 2026-11-16
status: running
type: lab
question: Can all 251 archetype x gender voice sets (D-0761 option A) be voiced and cut cleanly in one take each on gpt-realtime-2.1-mini, and do the sets sound distinct?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0761]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0761 (accepted, option A): a pre-made voice set per archetype and gender, picked by the merc's archetype; each set is job x2, quest x2, thanks x2 and six wordless sounds (base, happy, angry, surprised, hurt, attack). The designer kept OpenAI (verbatim): "ok lets keep using openai for now then." Method from E-0291 (one take, cut by word timings, sounds by silence). Two Opus writers write the sets (`writer-brief.md`; inputs `sets-men-in.json`, `sets-women-in.json` from `v5/src/engine/data/archetypes.json`: 125 men, 126 women). `run.mjs` voices, cuts and checks. What would change our minds: many sets failing the cut, lines dropped, or the designer hearing sets on the same voice as the same person.

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
