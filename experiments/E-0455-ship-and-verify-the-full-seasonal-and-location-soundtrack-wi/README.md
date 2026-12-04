---
id: E-0455
title: Ship and verify the full seasonal and location soundtrack with independent quest-track resume
date: 2026-12-04
status: running
type: lab
question: Can both clients play the seasonal library and retrieve the correct exploration and combat tracks at each site, fading and resuming them through a real encounter?
verdict:
decisions: [D-1240, D-1241]
commit: 4df6d7783
---

## Question

The designer approved the two-clock E-0454 audition: "sounds good. go ahead. i want about 50 quest/battle music pair, and about 50 songs per season for base." Test the expanded offline catalog against both location rosters and through the runtime playback entry points. Keep the source, license, and changes visible alongside each recording.

## Setup

Audit every final Vorbis master with FFmpeg. Check for duplicate recordings, four separate season pools, named-site and terrain coverage, and reachable quest pairs. Run the shipped Godot scene from an exported PCK. In the v5 browser game exercise a held seasonal score, a real watched encounter, a return to travel, and a second combat entrance.
