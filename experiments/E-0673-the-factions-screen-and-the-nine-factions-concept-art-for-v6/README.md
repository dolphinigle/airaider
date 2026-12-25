---
id: E-0673
title: "The Factions screen and the nine factions: concept art for v6"
date: 2026-12-25
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: What does the Factions screen look like in v6, and what else of the factions needs drawing?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, verbatim: "lets do factions next. pls create an artifact, tell me what we need to do, and starting point" / "we already have their favour, rewards, etc right?" / "from v5?" / "we also have stories too?"

## Setup

Page: https://claude.ai/artifact/Dg2UR11qD1joLMhNkbRNjx (slug `66a09418-d1a3-4571-918b-8199cdda80af`). `node data.cjs` takes the nine out of v5's `data/factions.ts`; `python3 page.py` builds `raw/page/` from `page.html`; `node look.cjs` checks it at three widths. No picture was drawn.

## Result

**What there is:**
- **Favour, rewards, blueprints:** v5 `params.ts` `factions` (steps 10 to 1000, what each gives, its cost a week; D-1103 points 375, 382, 1239, 1252, 1577).
- **Who they are:** v5 `data/factions.ts` (home, leader, envoy, story, how they speak, colours, skills, goods; accepted, point 424).
- **Stories:** v5's `faction-events.json` is empty, but v6's event set has them, each event with a picture (E-0553 `table/final/one.jsonl`, pictures `airaider-events/pics/<id>-<telling>.png`): 90 first times, 216 starts and 54 ends of a conflict or alliance, 9 raid warnings. More in `four.jsonl`.
- **Drawn:** the Embassy, quests on their papers, quests in a conflict, one envoy.

**To draw (Claude's list, waiting for the designer):** the Factions screen; the nine marks; the nine homes (already wanted by the world map, `world-map.artifact.html` "Faction homes"); the nine envoys. **Taken off the list** after the designer: "wait, war and friendship between factions arent they already drawn by events? same with debt?" Yes: 330 events on conflicts and alliances (60 brewing, 216 starting, 54 ending), 9 where a faction comes to collect, 9 raid warnings, all with pictures; and, Claude's reading, a new blueprint (18 events) the same way. On the Factions screen they only need a small mark.

**Starting point (Claude's):** the Factions screen, one faction at a time: the nine down the left, the home as a big picture, its paper at the right, the steps along the bottom. The favour a player works for stays on the Embassy's screen, as in v5.

## Verdict

Waiting for the designer's look.
