---
id: E-0464
title: Verify the doubled seasonal and location soundtrack
date: 2026-12-06
status: done
type: lab
question: Can both players use the larger library with stable site scores, distinct seasonal draws and complete credits?
verdict: Both players passed with 400 seasonal recordings, 100 mapped quest pairs, two victory fanfares and complete credits.
decisions: [D-1246]
commit:
---

## Setup

Compare the shared catalog with the pre-expansion release. Check the downloadable sources, unique works, offline masters and attribution. Check every site against the location roster and every battle introduction against the release loudness targets. Use the v5 browser and an exported Godot pack to exercise real playback. The designer identified *Snowy Day4* as a standout before the expansion.

## Selection and routing

Keep all 302 previously approved recordings and the ten terrain defaults. Select 200 more base pieces, with 50 per season, and five more exploration/battle pairs in each terrain. The new recordings use CC BY 4.0 (210), CC BY 3.0 (42) and CC0 (48). Original files and their hashes are in the author cache. Each new recording carries the source and artist credit in the catalog, with any work-specific attribution in the release credits. The original publisher notices and selection manifests are archived under `raw/source-notices-and-checks.tar.gz`.

In winter the additions include PeriTune’s *Snowy Day3*, Jonathan Shaw’s *Morning Frost* and Scott Buckley’s *Winter Waltz*. In autumn, *Woodland Fantasy* features a violin performance. Spring adds *In Tranquil Spring*, and summer adds *Market on the Sea*. Composer descriptions, instrumentation and decoded openings guided the selection. A complete listening review of all new recordings in gameplay remains open.

Each of the 360 named sites retains a fixed score. Match terrain and resident factions while keeping as many existing assignments as the balanced pools permit. 170 sites retain their previous score, and 190 change. Every score serves three or four sites and appears among the original 230 playable sites.

| Named site | Exploration | Combat |
| --- | --- | --- |
| Waterside / Bandits | Tropical Island | Blackmoor Tides |
| Mountains–Frozen North / Northern Jarldom | Mist Covered Mountains | Battle in the Winter |
| Ruins / Western Kingdom | The World at Your Door | Batalha #1 |
| Otherworld / Constructs | Crystal Palace | Battle - Crystal World |

## Verification

`python3 experiments/E-0464-verify-the-doubled-seasonal-and-location-soundtrack/verify.py` checks counts, prior assignments and masters against the approved release. The 602 packaged recordings have distinct SHA-256 hashes. Comparing acoustic fingerprints for all 180,901 pairs flagged no duplicate openings. All 300 new originals matched their source hashes. The 50 new battle recordings measure −14.2 to −13.7 LUFS. Forty-four start at zero and six start on an early accent. A nearly silent cave introduction was replaced with *Hymn Mysterious Caves*. The source, license and archive member distinguish different compositions distributed in one ZIP.

The new audio adds 984,550,737 bytes and 13 h 12 min. All 300 new masters are stereo 48 kHz Ogg Vorbis, with embedded artist, title and licence matching the catalog. The complete library occupies 2,124,226,749 bytes. Both the hold and quest players use the same masters in v5 and v6.

The exported offline Godot PCK contained every recording and credit. The test drew all 100 tracks in each seasonal pool without repeats and exercised quest transitions with measurable audio on the Music bus. It reported zero errors. In the v5 browser, seed 2’s *Hunt in the stone siege nursery* entered immediately on *Batalha #1*, crossfaded to *The World at Your Door*, then resumed battle at 9.62 seconds before the boss attacked. The same fanfare continued from the final kill into rewards. The seasonal playlist resumed when it finished. The test also opened all 602 credits, checked the current title, and exited to the title screen. Separate browser checks played one new track per season and both cues at Waterside / Bandits.

The v5 production asset build emitted all 602 masters with matching SHA-256 hashes. This packaging test skipped copying the unrelated public artwork. The shipped authoring guide documents how to add a new season track or site pair.

All 602 final masters passed full decoding, loudness and true-peak checks. The release checker also measured all 100 battle entrances.

| Rotation | Recordings | Playing time |
| --- | ---: | ---: |
| Spring | 100 | 4 h 43 min |
| Summer | 100 | 4 h 47 min |
| Autumn | 100 | 4 h 44 min |
| Winter | 100 | 5 h 23 min |
| Quest exploration | 100 | 4 h 11 min |
| Quest battle | 100 | 4 h 35 min |
