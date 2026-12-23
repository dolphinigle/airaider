---
id: E-0642
title: Building screen for v6: several layouts as a clickable mock, a production building with its tiles and a general one
date: 2026-12-23
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: "How should v6's building screen be laid out, for a production building with its tiles and for a general one?"
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The player spends a lot of time on the building screen (D-1103 point 2149), above all the production building's with its choosable tiles. Which layout reads best and is quickest to use, from a week 2 farm (one worker, two tiles) to a late smithy (six workers, 36 tiles, ten goods)? The designer, on starting it (2026-12-23): "ok building screen next. go ahead and create several mocks / images".

## Setup

A clickable mock, `mock/` (`build-img.py` makes `pics.js`; `shot.cjs <out> AB` and `CD` side by side take the pictures and check that nothing clips or overlaps). The content is v5's (`Building.tsx`, `Tiles.tsx`, `JobSlots.tsx`): the workers with their skill level and work, work × effectiveness, the tiles (their good, how much is worked, who works there, a missing input, a level too low), buying a tile, the goods with stock and the week's change, the inputs, the toggles with their steps, Auto with its checks, lower limits and priorities, the upgrades in the building (pt 1445), the step to the next building. Tiles are still bought (pt 2165). Yields, inputs, gates, work by level, tile prices and upgrade prices are the engine's (dumped from v5); stocks, flows and people are made up. The room pictures are the accepted concepts, the fort is `fort-4-one-row.jpg`.

Five buildings: the farm in week 2 and week 25, a week 80 smithy, a tavern (Morale), a museum (Prestige). Four layouts:

1. **In the room:** the room picture fills the screen, the crew along its front, tiles and goods on one panel; the upgrades on the panel's second tab.
2. **Over the fort:** a window on the fort screen; the unit cards below it sort by the building's skill and a press puts one to work.
3. **A shelf per good:** no painting: each good is a row with its inputs, − and + for its tiles, what it makes and its stock; a locked good is a shelf with its price.
4. **The big field:** the tiles are the screen, the goods a hand of cards to lay on them.

Page: https://claude.ai/artifact/NbPG2x5Vwpq4koMXVjFXqn (slug `aedceaf2-4647-41a6-9940-76ed8a70db15`).

**Round 1 checked** (code and Haiku): fixed prices running into the bonus on the upgrade board, the fort's labels showing through the window, a covered word on a toggle, half-empty museum and tavern screens. Waits for the designer's pick; Claude leans to 3 for production (goods, tiles and stock on one line, still readable at 36 tiles).
