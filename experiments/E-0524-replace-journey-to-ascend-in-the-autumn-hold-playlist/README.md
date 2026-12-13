---
id: E-0524
title: Replace Journey To Ascend in the autumn hold playlist
date: 2026-12-14
status: running
type: playtest
question: Can One Bard Band replace the rejected Journey To Ascend while preserving the autumn pool size and quest assignments?
verdict:
decisions: [D-1103]
---

## Question

The designer, verbatim: "journey to ascend bad song replace pls". Replace the autumn hold song and retain the rejection in the music authoring guide. E-0511 and E-0513 established reuse of one licensed recording for hold and exploration through identical metadata and one master.

## Setup

Reuse Alexander Nakarada’s existing One Bard Band exploration master at −19 LUFS for the autumn hold. The original publisher page (https://creatorchords.com/music/one-bard-band/) lists relaxed medieval/Celtic fantasy music, 120 BPM, and CC BY 4.0 with attribution; its shipped catalog already preserves those credits and source hash. Keep every quest pair and route. Check catalog invariants, original source hash and existing master with check.py, six catalog tests, v5 typecheck and the affected music-resume test. Drive the production browser player with a deterministic autumn draw (playback.mjs). No new media encoding, downloads or model calls.

## Result

Replaced Journey To Ascend with One Bard Band in the autumn hold. Spring/summer/autumn/winter remain 123/113/115/113 recordings. The catalog has 464 hold slots, 176 quest scores and 790 distinct recordings. Every quest assignment and route remains; shared metadata gains the identical autumn season in the existing exploration row.

The reused master is 182.83 seconds, −19.0 LUFS, −7.6 dBTP, 48 kHz stereo Ogg Vorbis. Its SHA-256 is `cb8923e4f1b1382ba2ef756ee2708cfe90e3e33aa51b623a25645e7446bba37c`. The cached original source matches its catalog hash. `raw/master-check.json` retains the measurement and catalog counts. No existing master was re-encoded.

Catalog validation and all six catalog unit tests pass. Production browser playback selects One Bard Band for autumn, decodes its full 182.833333-second duration and advances beyond two seconds with nonzero output (sample peak 0.0928). `raw/browser-playback.json` retains the receipt. Journey To Ascend is absent from the production recordings list. V5 typecheck and the affected music-resume test are pending.

Remove the rejected master from packaged audio while retaining the original source cache and asset history; the original master is also archived in `raw/journey-to-ascend.original.ogg`. Regenerate portable credits, and retain the rejection in the authoring guide.

No runtime code changed. No full suite, golden, play-through, bench or Godot export rerun; this checks the current v5 player and an existing shared master.

## Verdict

Pending.
