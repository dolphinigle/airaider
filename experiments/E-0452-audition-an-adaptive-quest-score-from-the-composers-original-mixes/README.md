---
id: E-0452
title: Audition an adaptive quest score from the composer’s original mixes
date: 2026-12-04
status: done
type: lab
question: Can a free composer-authored exploration and battle pair change state cleanly enough to audition for v6?
verdict: The two source recordings switch on one bar clock in both directions. The 16-second battle loop needs a listening decision before extending this approach to fifty locations’ scores.
decisions: [D-1240]
commit: 1a589c43f
---

## Listen

[Interactive listening Page and 36-second reel](https://chatgpt.com/space/page_c13ae55259e0819192931c9daa3e3860). Click **Play demo**, then **Battle** and **Exploration**. The Page controls use eight-second excerpts. The [reel](samples/quest-audition.mp3) uses the longer recordings and switches at 12 and 24 seconds.

For the full interactive loops on this PC, run `python3 listen.py` from this folder. It creates a self-contained listening page from the committed excerpts and opens it in the default browser.

## Source and changes

*Adaptive Game Music Demo* by Juhani Junkala (SubspaceAudio). The composer supplied the recordings and an FMOD project with two states. [Source and original demo video](https://opengameart.org/content/interactive-jrpg-music-in-fmod-studio) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Download the project ZIP on the source page. SHA-256 is `06b78e948ee12691caca426862af45b3d5555785e6f4ad9dc700210e29d12420`.

Use the stereo WAVs in the ZIP’s Assets folder. The source project gives the exploration loop as part 1 seconds 40–104, and battle as part 2 seconds 16–32. Export these intervals using FFmpeg with 44.1 kHz stereo Vorbis quality 7. The audition uses the author’s loop regions and our switching logic. Both loops start together. On a state change, Web Audio schedules a 40 ms crossfade at the next two-second bar. The composer’s original project also supplies an intro, outro and stinger. This audition isolates the two repeating sections.

## Result

Chromium decoded both files, switched to battle, returned to exploration on the same running clock, and stopped. The decoded loop lengths round to 64 and 16 seconds. The same browser mixer rendered the 36-second stereo reel offline. The encoded reel measures −19.0 LUFS and −11.1 dBTP.

## Verdict

The source has clearance for commercial game use and a working pair of recordings. A 16-second combat loop repeats four times in about a minute. Listen for that repetition and whether the instrumental sound fits a quest. This demo is separate from the release library pending the designer’s listen.
