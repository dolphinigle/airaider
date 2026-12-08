---
id: E-0477
title: Everyday remarks: a pool per archetype dealt into the recruit call
date: 2026-12-08
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: With the recruit call's one Remark (dealt from 8 fixed lines) replaced by a pool of about 100 everyday remarks per archetype, one dealt beside each archetype the call shows, do the cards' second small-talk lines stop copying one motif (the grey mule's bite) and keep the archetype's voice?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-09, verbatim: "pls check why ai really likes wording things like "mind the rope, it bites", like "bites" << this thing why??? it doesnt read well?"; then on the fix (a pool of about 150 remarks): "yup fix it." / "how bout 100 per archetype instead?"

The cause (the designer's ai-calls.jsonl, 9,974 calls): the recruit call's `speechExamples` asks for "an everyday remark like the Remark below", and the Remark is dealt from 8 fixed lines (`REMARKS`, D-0624), one of them "That grey mule bit me." It was dealt 183 times in 1,168 recruit calls; Haiku and gpt-6-luna copy its motif ("That mule looks ready to bite", "Mind the rope, it bites", "That mule's got a mean bite"). The card's speech examples then ride every later run and moment prompt as the unit's voice (the rope line in 31 run and 28 moment prompts, the mule lines in more), so the bite spreads ("Those blooms won't bite anyone now"). 96 "bite" lines in the log's outputs.

A pool per archetype (as E-0474's greetings) deals a different remark for each archetype shown, so no one line seeds an eighth of the company. It fails if the second speech example still copies the dealt line's motif or words, or if the card's two lines lose their archetype's voice.

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
