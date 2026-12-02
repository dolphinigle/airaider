---
id: E-0437
title: unit art style on transparency: prompt wording vs a style sample to match the magenta set's bold ink look
date: 2026-12-02
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can the prompt alone (wording, or an old set splash as a style sample) bring back the magenta set's bold dark ink and flat cel look on a transparent background?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-12-02): "can you try if changing the prompt for the style can fix it? we want the old image \"style\", but we want transparency. i think its just prompting issue then." D-1103 point 919 found the one difference between the in-game set (E-0213, magenta-keyed) and today's redraws (transparent): same model, quality, sizes, Style and Rendering lines, but the transparent redraws come back with soft outlines and painterly shading. If a wording change or a style sample brings the bold ink back on transparency, the redraw keeps real alpha; if neither does, magenta is the remaining lever (the designer's call).

Why we are asking, and what result would change our minds. Write this BEFORE running.

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
