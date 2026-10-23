---
id: E-0013
title: Quest design: board, node lines, rewards, failure, economy and writer lab
date: 2026-10-24
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: "What quest shape (stars, expiry, node lines, rewards, failure, injuries, gold) gives a Darkest Dungeon week loop where losing costs gold and picks are real choices, with light AI text on engine numbers?"
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Step 4 of the plan (NOW.md). The designer ruled the frame (D-0122): 3 random quests a week, level + stars + expiry, reserve one (a new reserve replaces it), losing injures the goers, each merc quests, rests or gets healed each week, rewards mostly gold, rarely materials, a gold recruit gacha, light action writing on engine numbers. Claude proposes the rest: what a star means, expiry, node lines, check nodes, retreat, failure pay, injury traits, gold numbers and the writer prompts.

What would change our minds: star budgets that leave quest odds flat across stars (stars mean nothing), an economy where one loss spirals or losses cost nothing, or writing that reads novel-like or templated.

## Setup

- **A, stars (sim):** the E-0012 sim (DD math), quest shapes by squad size, threat budget × m, Lv 1/5/10: quest win, downs (injuries) per merc, retreat split. `exp/a-stars.*`.
- **B, writer lab:** card prompt (board) + run prompt (departure), Sonnet as the cheap-model proxy, a context-free Opus verifier per prompt. `exp/b-writer/`.
- **C, economy (sim):** the week loop on A's tables: gold, injuries, recruits, benched weeks. `exp/c-economy.*`.

## Result

### Tone (designer, 2026-10-24)

Claude showed three voices on one quest: A tavern posting (blunt prose), B arcade callouts, C grim narrator one-liners. Designer: "your tone is incorrect by far"; "arcade callouts is closest"; "A and C are terrible". The target is E-0001 run 1 ("Suddenly a bear appears!", "Arrows from the treeline! An ambush!"); in-quest lines read like "A bear appears! (combat begins)" and "You need to cross a broken bridge! <engineering check>", and images carry the rest. Claude's reading: one plain line per moment saying what is there or what happened; exclamations fine; no metaphor, mood words or wordplay (B's "swallows half the chapel" was too cute); the engine prints the tag. Rounds after that: designer "you used ! too much?" (then: "!" only when something jumps out); "\"The priests wants them stoppped\" is worse than the erarlier, STop them! though. i think combination is good." Working rules (third sample, awaiting the read): card hook = the situation + a short order with "!" ("Make them stop!"); node lines get "!" only when something jumps out, else a plain sentence; results are plain sentences of what the merc did. **Designer: "yup those are excellent."** Then: "since we dont have images in v4, can you add icons or ascii images or somethign": Claude proposed emoji (engine icons per node type, check skill, family and effect; the AI picks one scene emoji per line; the image prompt is still written and stored), awaiting the read.

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
