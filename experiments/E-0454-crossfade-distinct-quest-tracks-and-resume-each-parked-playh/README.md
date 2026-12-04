---
id: E-0454
title: Crossfade distinct quest tracks and resume each parked playhead
date: 2026-12-04
status: done
type: lab
question: Can the two distinct quest cues crossfade and independently resume after repeated fights?
verdict: Both tracks resumed correctly in Chromium, including after reversing a fade. The second encounter in the recorded audition resumes battle 8.1 seconds into its loop.
decisions: [D-1241]
commit: 6b8732a11
---

## Listen

[Interactive Page and 36-second reel](https://chatgpt.com/space/page_b361b7179380819196ab57b8d88a254b). Press Play, Battle, Exploration, then Battle. The counters show each track’s position. For the full exploration loop run `python3 listen.py` from this folder. The Page embeds 16-second excerpts per track.

## Question

E-0452 kept two recordings on a shared running clock. E-0453 added layers to one continuously audible melody. The designer preferred distinct pieces and wanted the inactive track to wait at the position where it faded out. Use the same recordings as E-0452 so the new comparison changes only playback.

## Source

*Adaptive Game Music Demo* by Juhani Junkala (SubspaceAudio), [composer’s release](https://opengameart.org/content/interactive-jrpg-music-in-fmod-studio), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The player reuses the [credited E-0452 loop excerpts](../E-0452-audition-an-adaptive-quest-score-from-the-composers-original-mixes/README.md). Airaider set levels and scheduled the fades and resumes. No new music was composed.

## Result

The two cues fade concurrently for 1.1 seconds. The outgoing source stops on the audio clock at the end of the ramp. The incoming source starts from its own stored offset, wrapping at its own loop boundary. Requesting the same state preserves playback. A reversal partway through a fade inherits its current volume and position.

Chromium exercised entry, exit, re-entry and rapid reversal in both the full and compact players. Each inactive clock stayed fixed after its fade while the active clock continued to advance. The [recorded sequence](samples/two-encounters.mp3) uses the same player in an offline audio context. At 8 seconds combat begins, at 15 exploration resumes from 9.1, at 22 combat resumes from 8.1, and at 30 the quest returns to exploration. The production player is outside this audition.
