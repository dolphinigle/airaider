---
id: E-0549
title: Event texts told from the whole fact
date: 2026-12-17
status: done
type: lab
question: Why are the event cards' AI texts nonsensical in the designer's game, and does giving the AI the whole fact fix them?
verdict: The AI was given one partial telling, a random faction and sometimes a thrall in a free merc's role; with the whole fact first, 54 of 54 cards say what happened and what came of it.
decisions: [D-1103]
commit: 4f55568c4
---

## Question

The designer, in play: "most of the event texts are nonsensical? pls check logs?". What in the calls makes them so?

## Setup

- The play folder's `saves/ai-calls.jsonl`, every report call with an event on 2026-12-16 (25 cards), each matched to its event.
- `ev.mts`: the built prompt for given and random events on the game's own code (auto-played to week 20; seeds 12 and 77; 16 events from the log, 38 random). The cast is taken from the roster without checking the event's triggers, so a "wolfkin" here may be none.
- `run.py`: Haiku, thinking off, one call a prompt.
- `free-and-unclear.json`: an Opus agent's read of the 1,105 events a thrall could be cast in: 250 with a role only a free merc can play, 49 unclear descriptions. Both are applied in `v5/src/engine/data/events-list.json`.

## Result

`samples.txt` has all 54. From the log, before: "Blidger Rowanpelt and Simaro Topaz traded blows again and nursed their scratches, letting the work slide while a sealed royal request waited unanswered." After, the same event: "Anora Babachahi and Mokka Burntshank brawled over the last chop again. Both nursed their scratches and let their work slide, and the crew grew tired of it."

The weekly worker story before: "Wildlarch, who had lost a limb, carried herbs past the tanner's shed. A ruthless wind blew, but a farmhand shared hot broth and cheered them." After: "Lyssi Organza brushed the old mule at the Farm. The mule leaned into every stroke and nickered, and Lyssi smiled."

Read by Claude only; the designer's play log on the game's own model is the next check.

## Verdict

A cheap model retells what it is given and invents what is missing: give it the cause and the result, then the sample telling.
