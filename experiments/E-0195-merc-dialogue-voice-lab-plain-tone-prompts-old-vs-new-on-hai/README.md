---
id: E-0195
title: Merc dialogue voice lab: plain tone prompts, old vs new on Haiku and Sonnet
date: 2026-11-12
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do D-0548's plain-tone prompts give short, plain, merc-toned lines that pass shortUtterance, fill speechExamples and answer each other, on Haiku and Sonnet, where the old prompts gave cheesy quips?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0548]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer called the merc dialogue "very cheesy" and "the most jarring issue with the game right now" (quotes in D-0548), and saw speechExamples empty. D-0548 rewrites the recruit, report and run prompts toward plain tone words and three-to-eight-word lines, and relaxes the validation.

Automatic pass bar per model, fixed before running (not tuned after the designer's marks): every new line passes the new shortUtterance; speechExamples non-empty on at least 18 of 20 recruits; at least one multi-speaker situation shows an answer (a later line answering, teasing or naming an earlier speaker). Fable's design bar adds: at most 2 of 20 lines marked cheesy by the designer on the blind sheet. A failed bar allows at most one prompt fix round, then a report.

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
