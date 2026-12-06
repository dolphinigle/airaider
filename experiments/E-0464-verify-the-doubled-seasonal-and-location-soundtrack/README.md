---
id: E-0464
title: Verify the doubled seasonal and location soundtrack
date: 2026-12-06
status: running
type: lab
question: Can both players use the larger library with stable site scores, distinct seasonal draws and complete credits?
verdict:
decisions: [D-1246]
commit:
---

## Setup

Compare the shared catalog with the pre-expansion release. Check the downloadable sources, unique works, offline masters and attribution. Check every site against the location roster and every battle introduction against the release loudness targets. Use the v5 browser and an exported Godot pack to exercise real playback. The designer identified *Snowy Day4* as a standout before the expansion.

## Current handoff

The playable catalog is still the 302-recording baseline. The doubled release has not been integrated or pushed. No design question is open. Work in `/tmp/airaider-v6-music-work` on `music/v6-catalog`, tracking origin/main. The shared sources are in `~/airaider-assets/v6/music-sources`. D-1246 and two tested source preparation fixes are on main. Full-length Ogg inputs now rebuild with continuous timestamps. Scott Buckley’s original downloads work with the identified authoring client.

The three existing agents continue building into `/tmp/air4-double`. Consult their current outputs before starting any downloads. The spring/summer lane is `sun/rows.json` (hold_library), autumn/winter is `frost/rows.json` (players), and quest is `quest/pairs.json` (quest_library). Each writes masters in its own `audio/`. During the checkpoint the three directories had 88, 12 and 14 Oggs, respectively. Counts include candidates awaiting final selection. Use final manifests and corrected masters. Jonathan Shaw’s *In Tranquil Spring*, *Market on the Sea* and *Morning Frost* have verified sources. Test fixture `fixture/quest-player.json` drives a two-fight quest, seed 7, on the scratch Vite at 127.0.0.4:5499.

1. Combine the final manifests, remember new publisher credits, and keep all baseline catalog rows and recordings. Verify any shared-source ZIP against the pair of archive hash and member. Exclude retired works in `retired.json`. Only pre-March-2026 PeriTune is cleared under the library’s CC BY licence. Carry through author-specific credit text including Scott Buckley’s format and the Western Skies album notice. Use the tested `coverage.patch` thresholds with the enlarged catalog. Author-cache paths must match final IDs. Scratch prefixes can become stable `hold-` and `quest-` IDs with matching asset names and cache hard links.
2. Use `routes.py` with `preferences.json` and the real selections to distribute all ten pairs per terrain. It preserves previous assignments where possible, includes all ten scores among the 23 originally authored sites per terrain, and assigns each score to three or four sites overall. Preferences were set against the quest pair selections. Check again if selections change. The ten terrain defaults remain intact.
3. Run this experiment’s `verify.py`, regenerate packaged credits, run the release audio checker over the masters, and run `fingerprint.py capture` then its comparison on the approved new candidates. The baseline fingerprint cache already contains all 302. Test in the actual v5 quest and packaged Godot (set TMPDIR to a directory under /home for the export, with Godot 4.5.1 .NET under the E-0438 toolchain). Update CREDITS.md, docs/design/music.md, v5/PLAY.md and the authoring guide with final counts, examples and verified release size. Commit and push assets with the catalog and pull into play folder 1. Remove the handoff when E-0464 is complete.
