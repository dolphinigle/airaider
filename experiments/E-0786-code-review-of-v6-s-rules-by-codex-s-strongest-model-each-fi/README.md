---
id: E-0786
title: Code review of v6's rules by Codex's strongest model, each finding checked by Claude
date: 2027-01-01
status: running           # planned | running | done | abandoned
type: judge               # sim | playtest | lab | judge | research
question: Does a reading by another AI find real bugs in v6's finished rules that our tests miss?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 172bbcb482                 # the commit or tag of the code it ran on, if any
---

## Question

Are there real bugs in the finished rules of v6 that the tests don't see? The designer, 1 January 2027: "ok go ahead. on the strongest model on codex right?" One pass now, one on the screens before the first playtest of the whole game; never all the time. If nearly all findings are wrong or small, the second pass is not worth it.

## Setup

`run.sh <snapshot> <name> "<part>"`: gpt-6.3-astra, effort high, read only, on a frozen copy (`snapshot.txt`, made by `git archive`; the old game beside it). Brief: `prompt.md`; answer: `schema.json`. First quests (Quests, Fight, Finds) and events (Events, Records, Week, saving), then the cost is looked at, then the other modules. Every finding is checked by Claude in the code; only what breaks a game, a save or lags goes to folder 1, the small ones are listed here.

## Result

Running.
