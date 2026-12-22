---
id: E-0623
title: Godot idle breath from one still frame against the two-frame swap
date: 2026-12-22
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can Godot make a unit breathe well enough from idle A alone, so that the v6 sheet no longer needs a drawn idle B?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer would like a "sad" frame on the v6 sprite sheet, with no fourth row, and the wind-up stays for the blade trails; so idle B is the only cell that could be freed (unit-art.md section 8). The designer: "ok spawn a subagent to demo the godot idle sprite stretching, i wanna look if it looks good first". If the breath from one frame looks as good as the two drawn frames, or better, idle B can go; if it looks cheap, idle B stays and rest serves for sad.

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
