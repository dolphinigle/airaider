---
id: E-0468
title: quest writing v6: sense audit of the live runs, battle moments for the commentary, prompt fixes
date: 2026-12-06
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which classes of quest text make no literal sense in the designer's live game, and which prompt or dealt-data fixes (with the battle moments the designer asked for) remove them on the Haiku stand-in?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-12-07, D-1103 point 1154): "for quest dialogue also allow mercs to comment if someone took multiple enemies in one hit, or if their ward absorbed damage on their behalf, etc (engine should feed a random one to the ai or somethig based on how the battle went. basically better commentary)" and "pls find the todo to improve quest conversations / dialogues overall and do that overnight with my feedback above"; after the compact: "we want to get the PROMPT QUALITY to v6 -- that is, we want to optimize what we tell the ai, and improve theq uality of overall ai writing. this includes dialogues etc. v5 dialgoues are fine, but the quest ones in particular often comments or things that make no sense etc." The todo is FT-074 ("talk the purse down, talking a purse?"; foes misgendered).

The ground truth is the designer's own log (`v5/saves/ai-calls.jsonl` in the play folder): 1,098 quest-run calls and 1,786 board calls written by gpt-6-luna as they played. If the nonsense comes from what we deal the model (a curio, a skill and a prize dealt apart; stat lines as facts), the fix is the dealt input; if it comes from the wording, the prompt. A fix counts when a Haiku re-run of the same requests drops that class and a zero-context Opus reader parses the new prompt.

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
