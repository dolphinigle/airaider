---
id: E-0623
title: Godot idle breath from one still frame against the two-frame swap
date: 2026-12-22
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can Godot make a unit breathe well enough from idle A alone, so that the v6 sheet no longer needs a drawn idle B?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The v6 sprite sheet has no free cell for a "sad" pose. If one still idle frame, moved by Godot, looks alive enough, the drawn second idle frame (idle B) can go. The designer judges by eye, from three versions side by side; what would keep idle B is the one-picture versions looking dead, rubbery or worse than today's swap. Follows FT-091 options 1 and 2 (no finding speaks for or against it yet).

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
