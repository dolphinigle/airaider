---
id: E-0782
title: Pictures and sounds of v6 measured with real files: opening, the graphics card, memory, indexes, sounds (task 2.9)
date: 2026-12-31
status: done
type: sim
question: Do the plans of v6-media.md for opening, holding and playing the real pictures and sounds hold on this PC without losing a frame?
verdict: "Yes, but for one thing: the heaviest quest opens in 1.2 s, the fort takes at most 620 of 1,300 MB, sounds and music start in time; only the very largest pictures cost a frame or two, once each. The Windows PC is still to be measured."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 01c3e088e and the one that closes this record
---

## Question

[v6-media.md](../../docs/design/v6-media.md) part 7 asks twelve questions that everything about pictures and sound rests on: how long opening takes, what may go to the graphics card in a frame, what memory it takes, whether the fort stays under 1,300 MB. **What would change the plan:** a room that takes longer than about 100 ms to open, a large picture that costs a frame when handed over, more memory than width × height × 4, the fort close up over the limit.

## Setup

The game's own loader (`v6/apps/game/Pictures`) and packs in an exported Linux build, started with `-- --measure --packs=<folder>` (`v6/apps/game/Measure`). The packs hold what `v6/tools/media/proof.txt` names: the fort, all lands, relics, icons, the quest place with the most to open (q268), 12 bandits, 72 people, 24 event pictures. PC: i5-6600K (four cores), GTX 1070, SATA SSD, 60 Hz.

## Result

Two full runs on 1 January 2027, 01:33 and 01:39, the numbers side by side in [v6-media.md](../../docs/design/v6-media.md) part 7. The PC was busy both times (load 15 to 18, other folders' work), so the times are on the high side.

- **The first run's lost frames with sound and its 3.2 seconds on the hard disk were the stopwatch's:** it laid the reading of the indexes and tables to the frame after them. Mended between the runs. Really slow was only music, opened on the main thread (29 ms): now beside the game.
- **"The fort" is a stand-in:** the right number of real rooms, people, layers, pieces and decorations at six sizes, side by side, no camera. The still fort (2.12) is the real test.
- **Fights:** plain bits, not the game's effects.
- **An update** was counted by comparing the packs before and after in pieces of 1 MB, not by Steam.

## Files

`v6/tools/media/measure.sh`, `proof.txt`; `v6/apps/game/Measure`.
