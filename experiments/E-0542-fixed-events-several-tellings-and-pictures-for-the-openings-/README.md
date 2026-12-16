---
id: E-0542
title: Fixed events: several tellings and pictures for the openings, winter and debts
date: 2026-12-16
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can E-0539's Batch API recipe give the events that always come (openings, winter, debts) several tellings with pictures?
verdict: Yes. 33 of 33 pictures drawn on the Batch API for $0.28, none refused, back in under an hour; 24 tellings and 3 debt lines in the game.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 1621: the openings had no picture and one text each, so every playthrough told them the same way.

## Setup

`events.txt`: one telling a line (id, title, line, who, the picture's scene), written by Claude in samples.md's plain voice and the event SOP's picture principles (people, places and weather varied; an unknown recruit's, captive's or envoy's race stays unsaid). `prompts.py` writes the prompts (E-0516's form) and `v5/src/engine/data/fixed-events.json`. `batch.py submit`, then `poll` (E-0539's script): medium, 1536x1024, the style reference attached.

## Result

16 openings, 8 winters, 9 factions' debt collectors: 33 pictures, $0.28, none refused. Not looked at one by one (the designer's rule for event pictures); each opening and a winter opened in the game with its picture.

## Verdict

The recipe holds for a small set. Waiting on the designer's read of the tone.
