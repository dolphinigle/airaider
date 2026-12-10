---
id: E-0489
title: Complete PeriTune inventory and expand seasonal and quest music
date: 2026-12-10
status: done
type: research
question: Which remaining PeriTune recordings fit the seasonal hold and quest score, and can all selected works ship offline with correct provenance?
verdict: Added 191 verified PeriTune recordings; all 476 works accounted for, with 64 scene exclusions and 22 license holds.
decisions: [D-1252]
commit: 8cc993173
---

## Question

The designer wants Mr Lonogan replaced and every remaining fitting PeriTune piece added, with no count ceiling. Inventory the whole published library, account for existing pieces and deliberate exclusions, and extend the shared v5/v6 release. E-0459 established a warm working pulse at home and a clear lead in exploration; E-0456 requires battle entrances measured under the actual combat target. E-0464 leaves a complete listening review open: code and publisher metadata do not substitute for a human listening verdict.

The designer clarified, verbatim:

> mr lonogan: pls replace, not suitable as base music.

The designer also required the unfinished masters to remain outside the watched game folder, verbatim:

> yes just move all at once

> so it only realods once

## Setup

Archive the publisher index, individual work metadata and current terms in raw/. Deduplicate against the entire shipped catalog and previous removals. Download original sources into the author cache, fingerprint them and master selected recordings with v6/tools/music/prepare.py. Preserve distinct exploration/combat recordings and stable named-site routes where possible. Verify master format, loudness, battle entries, both runtime players and credits. Keep an itemized inventory and selection reason for every work, including exclusions and terms restrictions.

## Result

The complete publisher search catalog has 476 works. All 24 legacy category pages contain those same works plus one non-music warning post, explaining FT-092’s older count of 477. All 277 previously unrepresented works are cached: 298 source files, 1,632,672,048 bytes, with no failed downloads.

The explicit selection covers 191 new recordings: 65 seasonal and 126 quest/battle recordings. It leaves 64 works without a suitable present scene and 22 newer works under the commercial-bundling encryption restriction. The [unused list](unused.md) names every one; [inventory.csv](inventory.csv) accounts for all works. The shared release now contains 792 distinct recordings: 123 spring, 113 summer, 115 autumn and 113 winter hold pieces, 175 named-site scores, and the two existing victory fanfares. Every score reaches a currently playable site. Exactly 75 existing site assignments changed, one for each additional score; all old score rows and ten terrain defaults remain intact. The additions provide 9 h 56 min 43 s of recordings. Mr Lonogan was removed; Folk Roma is in summer.

The source-page audit found that `_inst` is also used for melody-off editions of already instrumental pieces. The selector now chooses a vocal-free edition only for a vocal work; Forest Sage and Conjurer retain their original leads. Tsumugu Kiseki’s page requires the exact Sinsy Yoko credit and removal of its opening clicks. The authoring recipe cuts 7.35 seconds, with the measured music onset near 7.40 seconds and a Codex-chosen 50 ms lead-in; original sources and the measured recipe remain in raw/. Its required credit and change notice ship with the recording.

Incremental writes into live audio initially triggered repeated Vite reloads. The unfinished masters were moved to raw staging immediately; candidate generation and playback checks now happen there, followed by one final publish batch.

## Verification

- All 277 remaining works downloaded without errors; every cached source matched its SHA-256, and every publisher ZIP passed its integrity check. The complete inventory records provenance and outcomes for all 476 works.
- All 191 new masters were fully decoded and measured during mastering, with metadata and 48 kHz stereo Vorbis headers rechecked on the final files. The release audit reused E-0464 measurements only for 592 byte-identical older masters, matched by SHA-256; nine changed or unmatched retained masters were decoded afresh. All 792 passed duration, level and true-peak rules. All 152 distinct battle entrances passed fresh first-three-second and sustained-passage measurements.
- Chromaprint 1.6.2 compared each new recording with the entire 792-recording release: first 55 seconds, 110/280-frame windows, ±16-frame alignment, mean bit error below 0.19. No duplicate opening was flagged. All 792 master SHA-256 values are distinct.
- Typecheck, including assignment of the candidate JSON to the production browser catalog type, passed. Six catalog tests and the affected browser-player unit test passed. No engine suite, WP golden or economy bench was run for this music-only change.
- The production browser player produced audible Music-bus output for one new piece in each season and a new score in all ten terrains. Exploration and battle resumed their own playheads after repeated transitions, with no page errors.
- The existing GUI music script passed against seed 2’s generated fixture, using Caves / Slavers: Lost Place3 / Demise. Battle led the opening and resumed before the boss at 7.16 seconds. All 792 credits, required contributor text, victory continuity, seasonal return and title exit passed.
- Godot 4.5.1 .NET imported the complete candidate and exported an offline PCK. Its production director reported 464 hold tracks, 175 quest pairs and zero errors. The Music bus yielded 45,056 frames at a 0.7824 peak.
- The Vite production asset build emitted all 792 Ogg files with hashes matching the verified masters. It skipped copying unrelated public artwork. The audio occupies 2,914,325,923 bytes.
- The final live publish took 0.127 seconds. The observer counted one full-page navigation in its publish window; its immediate unversioned module read retained a stale pre-publish instance, so the observer now waits for a fresh module. A separate fresh live browser confirmed 792 recordings, 464 hold pieces, 175 scores, no Mr Lonogan and Folk Roma in summer. Original failed diagnostics and final receipts remain in raw/.

The complete assets are committed in airaider-assets as `1b3eb11d`. Catalog, credits, tooling and the updated FT-092 are in this repo. The [unused list](unused.md) gives every remaining title and reason. A full listening review of every work remains open; selection uses publisher descriptions and instrumentation plus the measured and representative playback checks above.

## Verdict

The authorized PeriTune expansion is shipped in one final media/catalog batch. All works are accounted for, without forcing equal seasonal pool sizes or rejecting exploration music solely for lack of a new battle companion. FT-092’s PeriTune portion is complete; its separate Jason Shaw expansion remains open.
