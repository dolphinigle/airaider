---
id: E-0443
title: Free listening shortlist for the v6 hold and ten battle locations
date: 2026-12-04
status: done
type: research
question: Which free tracks can cover the hold and all ten terrain fights under commercial game terms?
verdict: Three CC0 hold candidates and ten distinct CC BY battle tracks cover the shortlist with zero license fees. Castle Town can carry the same melody across four seasonal arrangements.
decisions: []
commit: db91908d9
---

## Question

E-0442 found a paid pack. The designer asked for free pieces and a ChatGPT Page to hear them. D-1233's proposed ten locations mean the ten terrain types.

## Result

The [listening Page](https://chatgpt.com/space/page_40bf109c9cc08191975ba27dad8a5b7e) has the creators’ previews, track credits and the seasonal excerpt. The hold candidates are all CC0.

- [A Small Fire Will Do](https://opengameart.org/content/a-small-fire-will-do-calming-loop)
- [Sunset Plains](https://opengameart.org/content/sunset-plains)
- [Castle Town](https://opengameart.org/content/castle-town)

Cal McEachern’s A Small Fire Will Do is the first pick for a quiet homecoming. Yoiyami’s Sunset Plains offers more space. Will Carpenter’s Castle Town includes notation, so we can keep its opening phrase and change who plays it.

In the [47-second demo](samples/castle-town-four-seasons.mp3), the same four bars cycle through spring (0:00), summer (0:11), autumn (0:21) and winter (0:33). These are new audition arrangements of Carpenter’s score.

| Location | Alexander Nakarada track and credit |
| --- | --- |
| Waterside | [Battle of the Creek](https://creatorchords.com/music/battle-of-the-creek/) |
| Sanctum | [Forsaken Sanctum](https://creatorchords.com/music/forsaken-sanctum/) |
| Wilderness | [Chased by Wolves](https://creatorchords.com/music/chased-by-wolves/) |
| Mountains / Frozen North | [The Cold Battle](https://creatorchords.com/music/the-cold-battle/) |
| Caves / Undercity | [Dark Hollows](https://creatorchords.com/music/dark-hollows/) |
| Wastes | [The Desert](https://creatorchords.com/music/the-desert/) |
| Ruins | [Battle Loop](https://creatorchords.com/music/battle-loop/) |
| Settlement | [Chase](https://creatorchords.com/music/chase/) |
| Stronghold | [Enemy at the Gates](https://creatorchords.com/music/enemy-at-the-gates/) |
| Otherworld | [Devil's Hymn](https://creatorchords.com/music/devils-hymn/) |

## Setup and rights

Checked the three OpenGameArt license fields and each individual CreatorChords listing, and fetched audio from the composer’s player for each battle track. Each battle recording is offered with attribution. Include the composer, title, original link, license link and a description of edits when used. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [CC0](https://creativecommons.org/publicdomain/zero/1.0/)

To reproduce the four excerpts, take Castle_Town.mid from Carpenter’s archive and run seasonal-demo.py with the MIDI, TimGM6mb.sf2 (Ubuntu timgm6mb-soundfont) and the destination WAV as arguments. It uses mido, tinysoundfont and NumPy. Encode with FFmpeg libmp3lame at 112 kb/s. The MP3 decodes to 47.75 seconds with a peak of −2.1 dBFS.

## Verdict

Audition Battle of the Creek and Forsaken Sanctum back to back for the largest change of place. All ten are available from one composer at no license fee. Cuts for short fights, loop points and balance against hits remain listening decisions.
