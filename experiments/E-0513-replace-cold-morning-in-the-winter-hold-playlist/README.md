---
id: E-0513
title: Replace Cold Morning in the winter hold playlist
date: 2026-12-13
status: done
type: playtest
question: Can Glimmering Woods replace the rejected Cold Morning while preserving the winter pool and quest assignments?
verdict: Glimmering Woods replaces Cold Morning with working winter playback and unchanged quest assignments.
decisions: [D-1103]
---

## Question

The designer, verbatim: "cold morning bad song pls replace". Replace the winter hold recording with a gentler melodic base choice and retain the rejection in the authoring guide.

## Setup

Reuse PeriTune’s existing CC BY 4.0 Glimmering Woods exploration recording and −19 LUFS master, also assigning its identical metadata to winter at the hold. Its original publisher page describes a gentle fantasy night piece. Preserve every quest route and pair. Check catalog invariants, measure the existing master, typecheck and run the affected music-resume test, then drive the production browser player with a deterministic winter draw (playback.mjs). No AI calls or new media generation.

## Result

- Replaced Cold Morning with Glimmering Woods in the winter hold pool; spring/summer/autumn/winter remain 123/113/115/113 recordings. The library has 464 hold slots, 176 quest scores and 791 distinct recordings.
- All quest routes and pairs retain their assignments; the shared exploration row gains the identical winter season metadata required by recording deduplication. One existing master and credit serve both roles.
- Full replacement master: 219.88 seconds, −19.1 LUFS, −8.8 dBTP, 48 kHz stereo Ogg Vorbis. Its SHA-256 remains `7cf11814ee55d67d70983a9c9ba6aeaca5b85fac61ff4edbf2ec4bfc141f980a`. Cached original MP3 matches the existing source hash. Measurements: `raw/master-check.json`.
- Production browser playback selected Glimmering Woods for winter, decoded the complete 219.88075-second recording and advanced past two seconds with nonzero output (sample peak 0.159). `raw/browser-playback.json` preserves the result. Cold Morning is absent from the production recordings list.
- Catalog validation, six catalog unit tests, the v5 typecheck and the affected music-resume test (one test) pass.
- Cold Morning’s packaged master is removed; its source remains in the author cache and asset history, and the old master is preserved in `raw/cold-morning.original.ogg`. Assets commit: `6d896ba4`. Portable credits are regenerated; the authoring guide retains the designer’s rejection.
- No runtime code or audio encoding changed. No full suite, golden, play-through, bench or Godot export rerun; this checks the current v5 player and the existing shared master.

## Verdict

Ship the replacement. The designer will judge its fit during the live playthrough; keep Cold Morning excluded from future additions.
