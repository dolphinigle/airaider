---
id: E-0609
title: Sound design principles for the v6 interface, rewards and hold
date: 2026-12-22
status: done
type: research
question: What makes game interface and reward sound good, by the people who make it, the research and the players?
verdict: "Twelve sourced principles: how often a sound is heard and how vital it is decide what it may be; one material world; even loudness; notes kept for rewards; the most-heard sounds polished first. v5's set breaks several of them"
decisions: []
commit: 18ba29075
---

## Question

The designer, 2026-12-22, on v6 prep: the sounds are inconsistent, "some are good, some can be improved, some should get a new sounds". Claude proposed sorting the 75 sounds and picking a wood, paper and leather style; the designer: "no you should research first what is good sound design principles" (D-1103 point 1950). The proposal would change if sources showed that a listening sort is the wrong first step, or that real-material sounds are the wrong direction.

## Setup

- Web searches (interface sound principles, named games, earcon research, mixing, rewards, repetition, player complaints) and four Opus readers on the best pages. Pages read in full and pages seen only as a search summary are marked in the reference page, with the pages that refused.
- v5's set (E-0405, `v5/src/web/audio/sounds.json`, `sound.tsx`) read and measured: ffmpeg decode, the loudest 100 ms RMS in dBFS, plus the middle of each event's volume range. Nothing was listened to.

## Result

The principles, games list, sources and gaps: [docs/reference/sound-design-games.md](../../docs/reference/sound-design-games.md).

**v5 against them:**

| Principle | v5 today |
|---|---|
| Even loudness | click plays at -29 dB, open -23, toggle -21, notify -18, confirm -16: 13 dB between click and confirm |
| Vary the frequent sounds | one take per event, click pitch varied by 3% |
| One material world | interface from Kenney packs; combat and rewards mix anime, cartoon and realistic libraries |
| The thing, not the mouse | the shared press handler gives nearly every button click, toggle or confirm; no button names its own sound (`data-sfx` is used only to silence the mute button) |
| A reward as big as it is | one `success` chime for box finds below 4 stars, prestige rungs and blueprints; `crit` and `hit-medium` are the same recording |
| Own slider | the Effects slider covers interface and combat together |
| Quiet hovers | kept: hover plays at -42 dB, at most every 80 ms |

Level up is "Power Up Bright Positive ... Crash Shimmer" from an anime pack; the designer: "bad: level up".

## Verdict

Start from how often each sound is heard and how vital it is, not from a flat sort of all 75. Real materials are supported by Civ VII and the auditory icon writing. The soundtrack has hundreds of recordings in many keys, so (Claude's inference, not sourced) frequent interface sounds should carry no clear note, and only rewards should be musical.

## Next

The designer's read of the principles; then the sound guide (which action gets which kind of sound), then candidates to listen to.
