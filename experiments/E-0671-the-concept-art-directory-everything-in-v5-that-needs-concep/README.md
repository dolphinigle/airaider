---
id: E-0671
title: "The concept art directory: everything in v5 that needs concept art, done and not done"
date: 2026-12-25
status: running           # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: What does the game need concept art for, read out of v5's code, and what of it is done?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 2556): "create a concept art directory, in particular, a COMPLETE AND THOROUGH list of all things we need to do concept arts, what is done and what not. instead of looking thoruhg memory, look through v5."

## Setup

Three Opus readers read v5's code in full (the 45 files of `v5/src/web/screens/`; the shell, fort, tray, reveals and quest stage; every picture the code loads and every kind of content in the engine). Claude checked the joined list against the engine's own list of screens (`ScreenName`, 30, all covered) and against each accepted picture's description in [concept-art.md](../../docs/design/concept-art.md): a thing is "Done" only if an accepted picture shows it.

- **`directory.txt` is the list. Change it there,** then `python3 build.py`: it writes the page (`raw/page/`) and [concept-art-directory.md](../../docs/design/concept-art-directory.md), and stops if a named picture does not exist. `look.cjs` checks the page.
- Page: https://claude.ai/artifact/Q6F1uwm9ukWyymKzUN6GJ1 (slug `bafd8ba8-3669-4b33-962e-e71f6aaafb2e`, version: ask `get_artifact`; `index.html` and `big-0..7.js`).
- **When a picture is accepted:** its row to `D` with the file, build, update the page.

## Result

First 183 things; after the designer's corrections (points 2567, 2574) 174: 79 to do, 19 done in part, 55 done, 7 drawn in other work, 4 later, 10 that need no picture.

- **What the first list got wrong:** it called the element Chaos (the player sees Dark, D-0561), it missed the 90 first-time faction events of point 1657, it listed the old entrance beside the Gate, and it had a lost quest's end and the Items tab as to do although point 2389 says neither needs a picture. All four stood in the records: code alone does not say what was ruled since.
- Nothing at all is drawn for: the title screen and starting a game, the Market. Of factions only small marks and one envoy.
- *Claude's readings, to confirm:* v5's simple view with tiny houses gave way to the data view; no icon key in v6; the unit card popup opens the unit's page; "Loading" is Claude's own.
- v5 has no win, no game over and no tutorial. The goals at the top right take the tutorial's place (FT-132); the ending comes after Early Access.

## Verdict

Waiting for the designer's look.
