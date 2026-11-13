---
id: E-0208
title: Unit art table v3: 45 rows per race and gender for the new fight styles
date: 2026-11-13
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can the E-0041 table be rebuilt for the D-0576 style list (45 keys per race and gender, 540 in all) against the E-0048 mix scaled to 45, with military clothing at 5%, reusing the old rows?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The fight styles replaced the old battle skills (D-0576, D-0578), so the unit art set grows from 32 to 45 images per race and gender (540). The designer's plan (2026-11-13): "(1) get the table readfy for persona/color-scheme/archetype one, then (2) get the posing done, then (3) use batch to generate". This is step 1.

The counts (`quotas-v3.json`) are E-0041's redo-v2 quotas scaled by 45/32, race leanings kept, and a new military clothing family at 5% of the set. The designer: "add military clothing on men too. its a famous archetype (see sadayoshi from Live a hero). same for women", then "put at 5% each". On the page claude.ai/artifact/Xu2KaR1HK1KxgUnsjvCwEs: "distribution looks ok. next, spawn agent to re-create the table. do check the previous versions. do note that clothing can have subtype, e.g., a revealing clothes (subtype military) etc".

The run works if all 12 tables pass `table-check.mjs`, reuse the old characters where counts allow, and pass a reader's check for setting fit and persona spread.

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
