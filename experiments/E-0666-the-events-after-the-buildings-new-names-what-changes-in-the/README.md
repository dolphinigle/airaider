---
id: E-0666
title: "The events after the buildings' new names: what changes in the stories and pictures"
date: 2026-12-25
status: running
type: research
question: Which v6 events need a new name, a few new words, a new story or a new picture now that the 53 buildings have two names each and some changed what they are?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-12-25): "get the event table, and check if the events that are associated with these buildings need to be changed: minor renames, or total concept changes." The buildings: [place-art.md](../../docs/design/place-art.md), E-0648. The events: E-0553 `table/final/`. If nearly all needed new stories, a new writing run would be better than mending.

## START HERE

**The table is done (2026-12-25); the pictures wait for the designer's word on four samples:** https://claude.ai/artifact/SpR1CFrSnT4xm9LgaUG8QW (`samples.html`; ids e1824-4, e1363-3, e0549-3, e2491-3, already in `airaider-events/redraw/`, $0.17).

- **Done in the table, in E-0553** (its README "The buildings' names in the stories" says how to run it): the names are slots in 2,970 stories; 319 stories got a few new words, 129 level-up stories the new level names, 119 are new. 24 of the new ones are the stories where mercs trained in the Training Pit: only thralls train there. Trigger, star and good or bad side stay; ten Classroom events need captives in training, eight Exercise Yard ones a thrall.
- **Left, pictures** (`pictures.tsv`, 119 rows): 39 with a new story, 53 of the wrong place, 27 borderline, 8 whose story was kept after all (look first, they may do). Write each one's place in E-0553 `table/art/rooms.json`, then `pictures_rooms.py ID ..` and `redraw_api.py ID ..`; Haiku looks (`redraw_check.sh`); the designer; take-over by hand (E-0553 README). **e1054-4 has an older redraw in the way:** move it to `redraw/tries/` first. The level-up pictures wait for the rooms, the Port's 18 for the designer (may it open onto the sea?).

## The plan as the designer read it (2026-12-25; D-1103 point 2468)

0. **Before touching E-0553's files, ask folder 4's session** (its session made them). Never edit `table/final/` by hand: mend the source tables, then `finalize.py`. Read docs/design/prompts.md ("The core tenet", "What good writing is", "Writing events") and events.md before writing any story.
1. **Names, 847 events:** each building name in a story, title, general line and trigger becomes a slot with the two names (first at tiers 1 to 3, second from 4). Upgrade names change to E-0648 `upgrades.txt` (64 of the 92 matched switch events have a renamed upgrade; seven did not match by code: e0640, e1913, e2857, e2960, e3244, e4787, e5043). Code swaps, then checks that no old name is left and that each sentence reads right with both names: plurals (Beast Pens, Battlements, Grounds), "a/an", "on our" against "in our", a name used for a person ("our Tailor", "Zoo keeper"), titles in capitals, lower-case leftovers ("the tower", "the lodge").
2. **Few words, 219 stories** (`stories.tsv`).
3. **New stories, 55, and about 50 level-up ones.** First about SIX CLASSROOM STORIES IN CHAT for the designer; the rest after their word. **The trigger stays; the effect may change to fit the new story, unless the event is there for that one effect** (the designer: "you dont have to keep the effects no? unless its for something specific?"; "the triggers you probably should keep"). *Claude's:* the star and the good or bad side stay, so the balance holds; an event has one effect for all its stories, so a new effect must fit the stories that are kept, or they are told anew too; `effect`, `does` and `general` change together.
4. **Check and save:** a fresh reader over every changed story with both names; `finalize.py`; push.
5. **Pictures, 107** (`pictures.tsv`: 27 new story, 53 wrong place, 27 borderline; the designer on the borderline ones: "redo the borderlines, its fine"). Five first for the designer, then the rest; about $4.60 at $0.0433 each (E-0553 `redraw_api.py`, 2.6 High). Old pictures stay until the new are accepted. The Port's 18 last: it is drawn underground as designed; the designer was asked whether it may open onto the sea and has not said.

**Waits for the rooms, being written again (pt 2456):** every picture that shows one room of one level. The level-up stories were done without the rooms: they stand on people, the building's purpose and its named upgrades.

**Not in the plan, told to the designer:** no events exist for growing to levels 2, 5 and 6 (each building has three cards, for levels 3 and 4), and none for captive requests at the Contracts Office (FT-125).

## Setup

`scripts/` ran in a copy of E-0553's folder beside E-0648's: `scan.py` (which events are tied to a building: by trigger, effect or name), `read.py` (Opus medium, one call a building, each story against the new rooms; run twice, `reads/a`, `reads/b`), `merge.py`, `pics.py` (each picture's plan against the new building, `reads/p1`), `lookpics.py` (Haiku on 258 of the pictures themselves: the doubtful, the most changed buildings, 60 random ones; `reads/look.json`). The last calls are Claude's. The Captive Yard was read again after its names were mended (Captive Yard, Captive Grounds): a walled lawn where captives rest and exercise.

## Result

| What they need | Events | Stories | New picture | Borderline | Same picture |
|---|---|---|---|---|---|
| Nothing | 14 | 166 | 0 | 0 | 14 |
| Only the new name | 652 | 2,543 | 25 | 15 | 612 |
| New name and a few words | 108 | 219 | 15 | 7 | 86 |
| At least one new story | 34 | 55 | 24 | 2 | 8 |
| "A building grew a level" | 53 | 159 (about 50 new) | 16 | 3 | 34 |
| Total | 861 | 3,142 | 80 | 27 | 754 |

- **New stories:** the Broker's Hall (now the classroom) 23 of its 56, the Captive Yard 2, fifteen others 30.
- **Pictures of the wrong place:** Port 18 (open sea; now an underground river), Training Hall 14 (outdoors; now a hall), Whipping Yard 10 (halls; now open air), others 11.
- The room-based calls (few words, the 30, the level-ups) may move when the rooms are written again. The random sample found no real miss.
- `reads/a` and `reads/b` for the Captive Yard are the later reading. n0022-2's picture was not looked at; it counts as borderline because its plan shows huts.
