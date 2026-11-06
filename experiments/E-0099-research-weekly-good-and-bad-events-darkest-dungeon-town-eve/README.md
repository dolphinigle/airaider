---
id: E-0099
title: Research: weekly good and bad events (Darkest Dungeon town events, colony-sim conditions, director and telegraph patterns)
date: 2026-11-06
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: What event patterns (Darkest Dungeon town events, colony-sim weekly conditions, director and telegraphing designs) make start-of-week good and bad conditions that change which activity is worth doing, and which ones fit airaider's rules?
verdict: Weekly conditions work when they re-price choices the player already makes, come with a counter, and run on a director with a none weight, spacing and a calm after hard weeks; density at one a week is untested. # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer's next queue item is the weekly events list (D-0372, FT-003): independent good and bad conditions shown at the start of the week before planning, lasting that week, from about week 3 to 5, in the manner of Darkest Dungeon town events. No Darkest Dungeon research has been done (D-0368 says so). The designer wants real research with a games list, not a shallow synthesis. A result that shows events only work as noise, or need systems airaider lacks, would change what we draft.

Settled rules the agents were given: events are engine-led and AI-flavored; they change a relevant activity, stock, trade or need so the player responds with assignments, purchases, stored supplies or the quest decision; bad events create a plan adjustment or a use for reserves, not just a money loss; no raids, permanent damage, betrayal or disease in the first list; temporary Prestige effects touch held contribution only; every feature must play as plain text.

## Setup

Three Opus research agents (A Darkest Dungeon town events and town-phase games; B colony and management game weekly conditions; C director, pacing and telegraphing patterns). Each writes `notes/<letter>-*.md` in this folder and returns a short summary. Briefs and settled rules are as above.

## Result

Three agents (Opus) wrote `notes/A-darkest-dungeon-town-events.md` (all 71 Darkest Dungeon town events plus about 65 DD2 Kingdoms events verified, 26 other-game rows), `notes/B-colony-conditions.md` (RimWorld conditions, 33 game rows, condition shapes and a map onto airaider's systems) and `notes/C-director-and-telegraph.md` (directors, telegraphing, good-not-free-money, freshness mechanisms, presentation, a director sketch). Master games list: [reference/weekly-events-games.md](../../docs/reference/weekly-events-games.md). Findings are in docs/findings.md.

Key results: (1) most DD events re-price choices already on the table and every bad one has a detour; (2) flip events and good/bad twins carry the most decision per line; (3) directors use separate good and bad rolls, a none weight, minimum gaps, calm after a hard week, pity and cooldowns; (4) freshness comes from roster, building and season fit, tiers, follow-ups; (5) complaints are late-game dead value, repeating nags and loss without a choice. Caveats: some sources were snippets or memory (marked in the notes); the DD per-event numbers come from modders quoting the data file.

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

A first events list can be a small table of knobs (system x direction x size) with good/bad twins, each with an engine-written answer line, run by a simple director. It is proposed as D-0406. Density and freshness need a playtest.

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
