---
id: E-0528
title: Grok on the API: Grok Imagine pictures (magenta, transparency, sprite sheets) and grok-4.3 vs grok-4.7 on structured prompts
date: 2026-12-14
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can Grok Imagine draw the unit art (magenta splash and sprite sheet) and at which size and price, and is grok-4.7 worth its price over grok-4.3 on the game's structured prompts?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

FT-103. The designer, verbatim: "add a todo after i put some $ into groke: experiment with the image generator (in particular transparent background / magenta, same for sprites), and experiment with 4.3 vs latest grok in say structured formats"; then, with credit on the key: "pls conduct the xperiment as described earlier, and put the result in an artifact, with the $ spent etc" / "in particular questions is like does grok accept sizes, i know it accepts resolutions like 1k 2k 3k etc, whats the diff? it has pricing too pls check". Grok Imagine is already a setting (D-1103 points 1559-1560) but untested past a dry run. A clean key and passing sheet cut at a price under GPT medium would make it a real option; a failed key or sheet keeps it for splashes only or off. For text, grok-4.7 passing more of the engine's checks than grok-4.3 at an acceptable price would move the game's Grok to it. Part A pictures in `pics/`, part B text in `text/`.

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
