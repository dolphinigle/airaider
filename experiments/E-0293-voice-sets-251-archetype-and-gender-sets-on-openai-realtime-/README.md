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

**Sample round, 2026-11-16 (8 sets: tsundere, genki, gentle giant, grump men; tsundere, genki, onee-san, ice queen women; 1-to-3-word lines):**
- First cut (word timings only): mini 4 of 8, full 3 of 8. Causes: stutters ("W-whatever" heard as "Whatever"), unusual words ("Ara ara" heard as "Ah-da", "Otter"), mini reading the sound labels from the instruction aloud ("Neutral. Happy. Angry..."), sounds running together.
- Silence alone does not separate items either: the 11th and 12th longest quiet runs are close in most takes.
- Cutter fixes in `run.mjs`: stutter-proof, fuzzy word match (prefix or edit distance 1 to 2); a run of k missed lines between found ones (or the start) is cut from that stretch at its k-1 longest quiet runs; trailing missed lines join the sound tail; no label list in the instruction. `RECUT=1` re-cuts saved takes without a new voice call. Recut: mini 6 of 8, full 4 of 8.
- Full model with "a long two-second silence between items" (`GAP`, folder `raw-full-gap`): **7 of 8**, $0.026 to $0.043 a set; the failure (onee-san) opened with a spoken preamble, caught by the clip-length check (job-1 8.3 s). Plan: flagged sets get another take.

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
