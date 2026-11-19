---
id: D-1072
title: "The Reward screen's comment talks about one thing the run did, dealt per merc (the boss, top damage, the purse full or part, an injury, a battle item useful or idle, a check, ...), at most one merc on the purse"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-0599]
superseded-by:
evidence: []
sources: []
---

## Context

The departure call (D-0599) wrote each merc's Reward line "about how it ended, as the End line says", and the End line closes with "brought home the full purse ...", so the lines kept talking about the prize. The designer had asked for that to change earlier; the ask was never recorded and was lost.

## Decision

The designer, verbatim (2026-11-19/20): "also i remember asking you to fix the "quest complete" dialogue to NOT ALWAYS COMMENT ABOUT THE PRIZE. is that done?", then "yes i think you want to make the "quets reward" comment varies much more, like the "end of week" comment. it should comment on the quest randomly, for example: reward, who dealt the most damage, the boss, the reward (all), the reward (partial), injury, took a lot of damage, battle items bougth and useful, battle items bought and not useful, etc etc.", and "since this is falvor only ill leave it to you".

1. **One topic a merc** (designer; the list Claude's): the engine deals each merc alive at the end one thing the run really did, hashed per run and merc (no rng): the boss's killing blow, the most damage, the most hits taken, an injury, a near death, a squadmate lost, the purse (full / part / none), the finds, the merc's own battle item (paid off: it answers the card or was used up; or not needed), a check passed or failed, how it ended, what they want back at the fort. No two mercs the same topic; at most one on the purse.
2. **The departure call** names each merc's topic ("Home talk, m1: ...") and writes the line to it; the stock line (AI off, or a reply that never landed) is the topic's own (`END_LINES`, a line said by the merc it is about or by a squadmate).

## Consequences

- `endTalk`, `END_LINES`, `rewardComment` (quest/dialogue.ts); `RunReq.after.talk`; the run prompt (ai/prompts/run.ts). A context-free reader of the rendered prompt found the old one's stacked colons and money example; both are gone.
- Sample, 40 opening runs: 15 topics, the purse in 14 of 120 lines.
