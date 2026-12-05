---
id: E-0457
title: Audition melodic JRPG battle themes for quest fights
date: 2026-12-05
status: done
type: lab
question: Which arrangement makes an ordinary quest fight feel big at the existing battle volume?
verdict: The designer approved all three openings for regular fights.
decisions: []
commit: 49df4b6b7
---

## Question

The designer, verbatim: "battle musics are still not great. think of final fantasy i think, it has to be boombastic and stuffs. can you demo with a chatgpt page first what do you think is good"

E-0456 brought battle levels forward. This audition compares compositions at one loudness before recutting the game catalog.

## Audition

[Play the three excerpts on the ChatGPT Page](https://chatgpt.com/space/page_afd47738c7c08191b0290b220c26470c). The regular encounter pick is North Fantasy Music's orchestral loop. HitCtrl supplies the guitar-led elite option and Jonathan Shaw the villain's boss entrance. The suggested roles were for the audition. The designer approved all three for fights: "yup all those are good for fights. pls make the musics fits those more".

| Candidate and credited composer | Source recording | License |
| --- | --- | --- |
| JRPG Battle Theme by North Fantasy Music | [Original WAV](https://opengameart.org/content/jrpg-battle-theme) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| The Battle of Atheria by HitCtrl | [Original MP3](https://opengameart.org/content/battle-music-the-battle-of-atheria) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Showdown of Misdeeds composed by Jonathan Shaw (www.jshaw.co.uk) | [Original MP3 in ZIP](https://opengameart.org/node/116755) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |

## Setup and result

Save the three originals under `raw/` as `encounter.wav`, `atheria.mp3` and `showdown.mp3`. Run `python3 build.py`. Each player contains the opening 20 seconds of its track, with short edge fades and two-pass loudness normalization. The stereo Opus excerpts measured −13.8, −14.0 and −14.0 LUFS respectively. The experiment edits only these audition copies. The live quest assignments are outside this audition.

All three players decoded and played their embedded audio in sandboxed Chromium frames. Stop and replay controls returned to their initial state after stopping. The Page includes each original recording and its attribution.

## Adoption

The production catalog uses all three approved openings from 0:00. *JRPG Battle Theme* takes the Wilderness default, *The Battle of Atheria* replaces *Combat One* on its eleven Wastes sites, and *Showdown of Misdeeds* takes the Stronghold default and home raids. The 41 new recordings reach 298 named sites across ten terrains. Nine existing battle cues carry through, including *Battle of Skull Island*, *Riders of Ragnarok* and *Vortex of Souls*. PeriTune’s [JRPG battle collection](https://peritune.itch.io/battle-tracks-jrpg-battle-music-collection) provided the starting point for the additional orchestral and rock selections. The [catalog](../../v6/apps/game/music/library.json) credits each original recording and records its site assignments.
