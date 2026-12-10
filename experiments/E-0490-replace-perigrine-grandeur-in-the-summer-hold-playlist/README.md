---
id: E-0490
title: Replace Perigrine Grandeur in the summer hold playlist
date: 2026-12-10
status: done
type: playtest
question: Does a distinct acoustic replacement ship correctly in the summer hold playlist?
verdict: Replaced Perigrine Grandeur with Happy Ukulele; master, catalog, credits and production browser playback pass.
decisions: [D-1103]
commit: 49c7affc4
---

## Question

The designer, verbatim: "change preigrine grandeur to a different song, not suitable".
Replace the summer hold recording. E-0459 calls for a warm tune with a working pulse; E-0489 calls for staging media outside the watched tree. Check duplicates and previous removals, publisher terms, master levels, browser playback and credits.

## Setup

Choose Jason Shaw’s Happy Ukulele, published as medium-tempo, bright, happy and uplifting on https://audionautix.com/free-music/soundtrack. The publisher licenses commercial use under CC BY 4.0 with credit. Preserve the original source, hash and publisher-page snapshot in the author cache / raw evidence. Use the existing authoring recipe at −19 LUFS, 48 kHz stereo Vorbis. Verify the one changed recording and existing catalog invariants; no engine or economy checks.

## Result

The replacement is distinct from all 792 previously shipped recordings by title, download URL and source hash. The original MP3 SHA-256 is `a889352122c06f167bbfb106f9836f41efba9360c0544090074ede80922f194c`. The mastered Ogg is 96.10 seconds, −18.9 LUFS, −5.3 dBTP, 48 kHz stereo. Summer retains 113 pieces; all seasonal pools and quest routes are unchanged apart from this one recording.

Dobro Mashup was considered first but decoded to a 17.21-second cue, below the sustained-music minimum. Front Porch Sitter was also checked, but its publisher description is sad/pensive, contrary to E-0459. Neither is shipped. Happy Ukulele matches the warm acoustic summer direction by publisher description; the designer’s listening judgment remains the musical-fit check.

The existing six catalog tests, the affected music-resume test and v5 typecheck pass. The complete replacement master was decoded and measured; unchanged masters were not remeasured. `node experiments/E-0490-replace-perigrine-grandeur-in-the-summer-hold-playlist/playback.mjs` drove the production browser music player on port 5499 with AI disabled and the summer draw restricted in memory to the replacement. It reports the correct title, a 96.1045-second playable stream, advancing cursor and nonzero Music-bus output (peak 0.01428). Publisher snapshots, measurements and browser receipt live in raw/. Portable credits were regenerated. No engine suite, WP golden, economy bench or repeat Godot export was run for this catalog-only swap.

Assets commit `68302d86` removes the rejected Ogg and adds the replacement. The original sources remain in the private author cache.

## Verdict

Happy Ukulele replaces Perigrine Grandeur in the shared summer playlist. D-1103 point 1366 records the designer’s rejection; the authoring guide prevents accidental reuse.
