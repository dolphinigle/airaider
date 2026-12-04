---
id: E-0456
title: Audibility of the quest battle music in the live mix
date: 2026-12-05
status: done
type: lab
question: Can a quiet combat entrance be traced to the recording, entry time or game mix?
verdict: Combat One gained 6.9 dB at default settings. All 50 battle entrances passed after mastering and 25 new entry points.
decisions: []
commit: 5ae0e9b23
---

## Question

The designer heard almost no music on *Combat One*. E-0446 verified the whole-file masters and offline playback. A fight only plays a short excerpt, through the player's volume controls and under effects. Compare those entrances and the signal reaching the browser output before changing the mix.

## Setup

Run `python3 measure.py` from this folder. FFmpeg measures trailing three-second EBU R128 windows across each complete battle master and reports the entrance, the following sustained passage and the longest stretch below −30 LUFS. Gaps in the last three seconds of a recording are excluded from the dropout count.

Start the v5 Vite server on the folder’s test port. Run `node browser.cjs http://HOST:PORT` on Ubuntu. Chromium uses the production v5 unlock, sound preferences, location routing, music player, effects and compressor. A stereo worklet samples the compressor output for three seconds after the crossfade finishes. Test site: wastes/cultists. Heavy hit every 500 ms in the effects sample. The browser uses fresh local storage and its default master (50%), music (70%) and effects (100%). Output levels are digital RMS in dBFS. The physical speaker and operating-system volume are outside the measurement.

## Result

| Browser output | Original | New master and entrance |
| --- | ---: | ---: |
| Nowhere Land, travel | −53.8 | −53.8 |
| Combat One, first fight | −37.4 | −30.5 |
| Repeated heavy hits and battle music | −23.7 | −23.1 |

The new recording measured −30.2 at the original 7.4-second entrance. Mastering accounted for the level improvement. The new 49.71-second entrance selects the more developed passage. The first fight reached 50.93 seconds after its fade. The second resumed from 64.88 seconds. The music slider at zero silenced the recording. Heavy hits alone measured −23.6 dBFS at these settings.

*Frozen Horde* exposed a separate issue. Its old entrance measured −37.2 LUFS over three seconds, followed by a median of −34.5 LUFS. The new entrance starts at 67.38 seconds.

Across the 50 scores, the median three-second entrance rose from −22.45 to −14.15 LUFS. The quietest rose from −37.2 to −17.3 LUFS. All 50 passed the release entrance check. Twelve previously had a post-entry stretch lasting at least five seconds below −30 LUFS, excluding the last three seconds of each file. Four still do, all in endings: *Seven Seas*, *Light’s Templar*, *Waltz of the Northern Light* and *Enemy at the Gates*. Natural file repeats still include the original intros.

## Verdict

The default relative level and selection of quiet introductions both contributed. The battle masters now target −14 LUFS, with dynamics controlled for wide recordings. Twenty-five first entrances now start on a stronger attack. Each quest resumes the two songs independently. The production authoring check now measures the entrance and its next passage as well as whole-track loudness.
