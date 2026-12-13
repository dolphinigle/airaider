---
id: E-0525
title: Replace Moorland in the autumn hold playlist
date: 2026-12-14
status: done
type: playtest
question: Can Minstrel replace the rejected Moorland while preserving the autumn pool size and quest assignments?
verdict: Minstrel replaces Moorland with working autumn playback and unchanged quest assignments.
decisions: [D-1103]
---

## Question

The designer, verbatim: "moorland bad". Apply the established replacement workflow and retain the rejection in the music authoring guide. E-0511, E-0513 and E-0524 established shared hold/exploration recordings through identical metadata and one master.

## Setup

Reuse PeriTune’s existing Minstrel exploration master at −19 LUFS for the autumn hold. Its original publisher page (https://peritune.com/blog/2015/12/01/minstrel/) describes a medieval recorder-and-lute waltz and explicitly licenses it CC BY 4.0; keep the shipped source hash and attribution. Keep every quest pair and route. Check catalog invariants, original source hash and complete existing master with check.py, six catalog tests, v5 typecheck and the affected music-resume test. Drive the production browser player with a deterministic autumn draw (playback.mjs). No new encoding, download or model call.

## Result

Replaced Moorland with Minstrel in the autumn hold. Spring/summer/autumn/winter remain 123/113/115/113 recordings. The catalog has 464 hold slots, 176 quest scores and 789 distinct recordings. Every quest pair and route remains; the existing shared exploration row gains identical autumn season metadata.

The reused master is 184.29 seconds, −19.0 LUFS, −8.6 dBTP, 48 kHz stereo Ogg Vorbis. Its SHA-256 is `299452539b01281fdf82f5fb72de5085cefdaf603bf74c60e84a9f0539f2066e`. The cached original source matches its catalog hash. `raw/master-check.json` retains measurements and counts. No master was re-encoded.

Catalog validation and all six catalog unit tests pass. Production browser playback selects Minstrel for autumn, decodes its complete 184.290083-second duration and advances past two seconds with nonzero output (sample peak 0.02299). `raw/browser-playback.json` retains the receipt. Moorland is absent from the production recordings list. V5 typecheck and the affected music-resume test (one test, after merging main) pass.

Removed the rejected packaged master (assets commit `51e458fc`), retaining the source cache, asset history and `raw/moorland.original.ogg`. Portable credits are regenerated, and the authoring guide retains the rejection.

No runtime code changed. No full suite, golden, play-through, bench or Godot export rerun; this checks the current v5 player and an existing shared master.

## Verdict

Ship Minstrel as the autumn hold replacement. Preserve its quest use and keep Moorland excluded from future additions.
