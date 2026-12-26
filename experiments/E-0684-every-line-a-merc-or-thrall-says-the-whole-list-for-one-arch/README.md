---
id: E-0684
title: Every line a merc or thrall says: the whole list for one archetype
date: 2026-12-26
status: running
type: research
question: At which moments does a merc or thrall speak, and how many lines does one archetype need?
verdict: proposed, 301 moments and the curios; the moments answered, the curios wait for the designer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Point 2778: the entire list of lines to write for each archetype, before anything is written.

## Setup

Read in v5: `quest/dialogue.ts` (every stock table), `week/notes.ts`, `events/post.ts`, `text/remarks.ts`, `relations`, the chronicle's ties, the prompts, the pools; the v6 rulings and concept art; E-0676's 360 finished curio tables; the reward rows of events.md. `lines.txt` is the source: moment, when, flags, a sample in three voices (hand-written by Claude). `python3 page.py` counts and makes the page (`page.html`) and `counts.json`.

## Result

- The page: https://claude.ai/artifact/AStmnk6g9m22wY3WFhn3qJ (slug `4c7fbf79-dc30-450e-a974-4802bd14c8c1`).
- Round 2 (point 2781): 301 moments, the designer's cuts and additions in. Round 1 had 271. Curios: 4,680 with 9,398 skills: 56 pairs of kind and skill, 523 with what is at stake.
- Speed: 100 kept lines take 28.3 s and about 3,100 tokens written, four calls at once (E-0680's trials): about 51,000 lines an hour, if the subscription's limit allows.
- Point 2769's list missed: relationships by name (15), needs by name, the enemies, the lands, answers to hiring, sending away, lessons and loans, and that thralls comment too.

## Next

**START HERE.** The moments are settled (point 2781); the curio never answers, and only "before at 50% or better" and "success" are about the curio itself (point 2783); asked: those two without the skill (Claude's pick, 12,253 lines an archetype, 2.4 million in all), and may the writing start. Then bring the list into archetypes.md's "writing to-do" in place of its tables, make one pool spec from it, trial the hardest voices, then all, Prestige (E-0680) first.
