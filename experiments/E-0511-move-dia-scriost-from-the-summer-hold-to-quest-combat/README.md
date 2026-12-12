---
id: E-0511
title: Move Dia Scriost from the summer hold to quest combat
date: 2026-12-12
status: done
type: playtest
question: Can Dia Scriost move from the hold to quest combat with a calmer summer replacement and correct battle playback?
verdict: RetroRoman City replaces Dia Scriost at the summer hold; Dia Scriost now scores northern-jarldom stronghold combat and resumes between fights.
decisions: [D-1103]
commit: e6e9177e4
---

## Question

The designer, verbatim: "dia scriost works better as quest song than base song. pls replace."

The original PeriTune page identifies Dia Scriost as a 170 BPM cinematic orchestral battle theme. Remove it from summer hold playback and use it for stronghold / northern-jarldom combat, with the existing Norður exploration recording. Replace the summer slot with RetroRoman City, an existing licensed town exploration recording, sharing its one master and provenance. E-0459 established warm, melodic working-hold music; E-0456 calls for measuring combat at its actual cue. E-0489 requires staging mastering outside the watched game tree.

## Setup

Retain verified original hashes and existing exploration IDs. Give Dia Scriost’s combat master the role-specific `quest-peritune-dia-scriost` ID, replacing its hold edition. Add one named-site score and change only its northern-jarldom route. Keep the previous score and every other route. Preserve the RetroRoman City exploration assignment; copy the same recording metadata into the summer pool. Stage a new Dia Scriost combat master at −14 LUFS and measure a strong battle entrance. Refresh credits; check the catalog, current master, crossfades, second-fight resume and base playback. No image or game-AI calls.

## Result

Summer’s Dia Scriost slot is replaced by PeriTune’s RetroRoman City (171.07 s, −19.0 LUFS, −10.1 dBTP). This shares the already shipped exploration recording and exact master; the settlement exploration assignment remains. Summer retains 113 pieces, with 464 hold entries overall. Shared metadata is identical, so credits and packaging keep one copy of the recording.

A new `stronghold-dia-scriost` score pairs the existing Norður exploration with the combat edition `quest-peritune-dia-scriost`. Only stronghold / northern-jarldom changes route; the old score remains assigned elsewhere. There are now 176 scores and the same 792 distinct recordings. Dia Scriost is absent from every hold season.

The full combat recording is 282.22 s, −14.1 LUFS, −5.5 dBTP, stereo 48 kHz Vorbis. Entry at 0 s measures −14.8 LUFS over the first three seconds and −14.3 LUFS median over the following passage. The original MP3 hash remains verified. The former hold master is archived in raw/ and removed from the shared release; the battle master’s SHA-256 is `02da9d23284a15d764b8562f27cb94f20fee2ea62964dcf5bb6d3ac71158c894`. Assets commit `2c67e2fa` publishes the exact verified bytes.

The portable credits were regenerated and are byte-identical: the musical works and attributions are unchanged. Catalog validation, six existing catalog tests, v5 typecheck and the affected music-resume test pass. Fresh level/format checks cover the battle master and the reused replacement; unchanged masters were not remeasured. The production browser player produces nonzero Music-bus output for both selections, switches to Norður outside fights, resumes the same Dia Scriost voice from 3.16 s in the second fight, and resumes RetroRoman City’s hold playhead on return. AI requests are blocked. Receipts are in raw/.

Mastering and the complete candidate audio directory stay outside the watched game tree until publication. The initial private-file check exposed Vite’s file enumeration requirement; the final staging directory enumerates all 792 exact masters. The return check reads the active loaded voice rather than a retired Audio element. No player code changed. No engine suite, play-through, WP golden, economy bench or repeat Godot export was run for this catalog/master role change.

D-1103 point 1460 and the authoring guide preserve the designer’s placement ruling for future expansions.

## Verdict

Dia Scriost is quest combat music. RetroRoman City supplies its former summer hold slot, with existing exploration use retained and musical continuity verified.
