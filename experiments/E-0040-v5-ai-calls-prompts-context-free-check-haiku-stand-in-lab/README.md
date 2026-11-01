---
id: E-0040
title: v5 AI calls: prompts, context-free check, Haiku stand-in lab
date: 2026-11-02
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do v5's AI calls, written short for cheap models, parse cleanly to a zero-context reader and produce valid, on-voice output from the Haiku stand-in with the engine's checks?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0323 stage 6, D-0309 (every v4 call kind, short backstories, building themes), D-0278 (short prompts for cheap models). Tests use Claude stand-ins, never the OpenAI key.

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
