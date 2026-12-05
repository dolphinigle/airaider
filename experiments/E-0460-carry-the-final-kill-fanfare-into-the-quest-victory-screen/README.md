---
id: E-0460
title: Carry the final-kill fanfare into the quest victory screen
date: 2026-12-05
status: done
type: playtest
question: Can a short fanfare start on the last foe and continue on the same playhead through the victory screen?
verdict: The watched victory retained its audio element and cursor. Skipped wins also played the cue.
decisions: [D-1103]
commit: 3a4f5376b
---

## Question

A quest can spend time on loot and the treasure room after its final fight. The win music should announce the kill, leave the player time to read the rewards, and keep its place as the screen changes.

## Setup

Use the seed 7 medium quest fixture from `v5/test/gui/quest-player-save.ts`. Run `v5/test/gui/music.mjs` against a scratch Vite once normally and once with `--skip-boss`. The script sets each foe to one HP so that the party reliably wins, waits for the boss, and checks the actual browser media element and playback position. Test a resumed win and a wipe from saved results. The headless Godot package test exercises both variations.

## Result

The watched run entered battle on the first room, resumed its battle music at the boss, and started a single victory recording before the reward screen appeared. Its media element and advancing playhead survived the screen change. A skipped win played one recording. Continuing restored the seasonal rotation. Reloading a wipe played no fanfare. Seeking near the end of the win cue returned to its refrain.

PeriTune’s *Result Celtic A* opens for 5.34 seconds and follows with a 28.44-second refrain. *Result Celtic B* opens for 4.56 seconds and follows with a 24.77-second refrain. The packaged recordings measured −15.2 and −15.6 LUFS. The catalog retains the publisher archive, exact recording members, checksum, and credits. [Original recordings](https://peritune.com/blog/2021/03/18/result_celtic/)

## Verdict

Use one victory music state from the final fight through rewards. Repeated calls for the same win keep its voice, while the next victory uses the other arrangement.
