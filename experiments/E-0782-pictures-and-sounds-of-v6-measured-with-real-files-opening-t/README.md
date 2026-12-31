---
id: E-0782
title: Pictures and sounds of v6 measured with real files: opening, the graphics card, memory, indexes, sounds (task 2.9)
date: 2026-12-31
status: running
type: sim
question: Do the plans of v6-media.md for opening, holding and playing the real pictures and sounds hold on this PC without losing a frame?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

[v6-media.md](../../docs/design/v6-media.md) part 7 asks twelve questions that everything about pictures and sound rests on: how long opening takes, what may go to the graphics card in a frame, what memory it takes, whether the fort stays under 1,300 MB. **What would change the plan:** a room that takes longer than about 100 ms to open, a large picture that costs a frame when handed over, more memory than width × height × 4, the fort close up over the limit.

## Setup

The game's own loader (`v6/apps/game/Pictures`) and packs in an exported Linux build, started with `-- --measure --packs=<folder>` (`v6/apps/game/Measure`). The packs hold what `v6/tools/media/proof.txt` names: the fort, all lands, relics, icons, the quest place with the most to open (q268), 12 bandits, 72 people, 24 event pictures. PC: i5-6600K (four cores), GTX 1070, SATA SSD, 60 Hz.

