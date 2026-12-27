---
id: E-0708
title: The map screen for v6: the world map in the Bestiary, to look around
date: 2026-12-28
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: What does the page look like where the player looks around the world map?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The map itself is accepted ([world-map.md](../../docs/design/world-map.md)). Its screen is only to look around, and is one of the Bestiary's options (point 3215). Which layout does the artist paint?

## Setup

A clickable mock, 1920 x 1080, no picture drawn: `mock/play/` (`map.js` has the camera and the names for all layouts, `style.css`), data and pictures by `python3 mock/assets.py` (all accepted pieces), the page's folder by `python3 mock/pack.py` -> `raw/out/`. `node look.mjs` through the heavy lock takes the pictures (`#a`, `#a-empire`, `#a-p157`) and lists names on each other, things sticking out and errors; `node play.mjs` presses, drags and zooms in each layout. Page: https://claude.ai/artifact/KYVw9NSgvai5SxcS8qM4qX (slug `962a6237-f937-48b0-aaab-3a16b77e9caa`, one file: `raw/out/page.html` as index.html).

## Result

**Round 1, waiting for the designer.** *All Claude's:*

- **Three layouts:** A the map fills the screen, the Bestiary is a row of see-through buttons at the left as on the fort; B an atlas, the map on the left page, what was pressed on the right one, the Bestiary as bookmarks; C the Embassy's pennants at the left, the Bestiary along the top.
- **The same in all three:** drag and zoom; kingdoms' names from afar, lands' names closer, places' names closest, a name showing only where it stands free; press a kingdom to go there, a place to read what it is. The fort with its name, the week's quests as red points with a line from the fort.
- **The kingdoms' colours are the factions' final ones** (point 2692), not those in `world-map.json`.
- **In B** a place shows a close-up of its bit of the map.
- **Left out:** picking a quest, favour, marks for quests won (point 1254 took them off v5's map).
- **The places have no picture of their own yet:** v6's new places are not in v5's rooms.
- The quests, the fort's spot and what is locked are examples.

## Next

The designer picks a layout and the building that opens the map; then the artist paints the whole page.
