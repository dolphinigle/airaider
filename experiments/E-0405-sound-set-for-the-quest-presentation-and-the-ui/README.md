---
id: E-0405
title: The sound set for the quest presentation and the UI, from the free packs, on a sound board
date: 2026-11-24
status: done
type: lab
question: Does a set of about 70 files from the free packs (Kenney CC0, Sonniss GDC bundles) cover every presentation and UI event?
verdict: "Yes: 75 sound effects (one take each) and one steady bed for each of the 230 LOCATIONs plus one loop per weather kind, all from the free packs, cover the presentation and the UI; the designer chose by listening, then left the last picks and the ambience to Claude (D-1103 points 294-304)"
decisions: []
commit:
---

## Question

The quest presentation is being built into v5 (D-1103 points 287-289; `docs/design/presentation-plan.md`, "The build", item 5). Today `v5/src/web/sound.tsx` synthesizes every sound in code. The set replaces those with real files and adds the presentation's events. The rulings: free packs only, no GPT sounds, about 60 sounds varied by pitch, volume and alternating takes (point 185, 192); Claude picks by file name and length and the designer listens on a sound board (point 199); sound goes into the UI too (point 288).

What would change our minds: the designer hears that the free packs miss whole families (bows, guns, marches) or that the Sonniss picks clash in style (anime voices, sci-fi designed sounds); then a CC0 pack fills the gap or the event is cut.

## Setup

- Sources: `/home/irvan/airaider-assets/sound/`: four Kenney packs (334 files) and `sonniss-gdc2026/` (347 WAVs). All 681 files were listed with their lengths (ffmpeg); picks were made from pack, folder and file names and lengths only, with coarse loudness maps (RMS per 50 ms or 1 s, printed as text) to find a take inside multi-take files and a steady window inside long ambiences. Nothing was listened to.
- `picks.py`: the table, one row per take: section, event, use line, source, kind, options (window, cap, first take, loop length), and the vary range (pitch, volume).
- `build.py` (python3 + numpy + ffmpeg 7.0.2): writes `/home/irvan/airaider-assets/sound/picked/<event>-<n>.ogg` and `sounds.json`.
  - One-shots: mono, 44.1 kHz; leading silence cut at -45 dB under the peak, the tail at -50 dB; `seg: first` keeps the first take of a multi-take file (up to the first 0.12 s gap); a cap ends with a fade. Loudness to -16 LUFS, measured by ffmpeg `loudnorm` (clips padded to 0.5 s), through a -1 dBFS limiter (`alimiter`, latency compensated) allowed to take at most 4 dB off the peaks; past that the gain is held back.
  - Ambience: stereo, a window of the loop length + 2 s; the last 2 s are crossfaded (equal power) into the first 2 s, so the loop is seamless (checked after encoding: the seam jump is under the 99th-percentile sample step on all 16 loops). Loudness to -24 LUFS, the same limiter with 2 dB allowed.
  - Vorbis quality 5.
- `sounds.json`: per file {section, event, file, source, license, seconds, use, loop, vary {pitch, volume}, lufs_in, gain_db, lufs_out}.
- `board.py` writes `board.html`: the sound board, all 103 files embedded as base64 (9.8 MB, one self-contained file; fonts from Google Fonts). Each button plays its take through Web Audio with a random playbackRate and gain inside the vary range and shows the values drawn; ambience rows have a loop toggle (Web Audio buffer loop, gapless); master volume, Stop all, a light/dark toggle. Checked headless at 400 px and 1100 px: no horizontal scroll, all 103 takes decode in Chromium, a loop starts and shows its values.
- Rerun: `python3 build.py && python3 board.py` (about 35 s).
- **Round 2 (D-1103 point 294):** `fetch.py <sonniss-all.tsv>` pulls single files out of the Sonniss GDC bundle zips of 2015-2024 by HTTP range requests (the central directory gives each member's local header offset, compressed size and method; stored or raw-deflate), without downloading the bundles. The index of 8,716 audio files across those years is the coordinator's `sonniss-all.tsv` (year, zip URL, size, path), built the same way. 27 candidates were shortlisted by name and size and extracted to `/home/irvan/airaider-assets/sound/sonniss-extra/<year>/<pack>/<file>` (53 MB). `build.py` gained `at_peak` (start just before the loudest 50 ms, for a thunder crack late in a long take) and writes `candidate` and `new_in` on the new rows; `board.py` labels them "candidate A/B/C" and marks their rows "new: pick one".

- **Round 3 (D-1103 point 295), the ambience:** `amb_picks.py` maps 273 named beds to Sonniss recordings (2015-2024 by zip member, 2026 on disk) and gives every LOCATION in `v5/src/engine/data/locations.json` two beds (picked from its name, its rooms and their cover), at most 4 LOCATIONs per bed; and two loops per weather kind. `amb_build.py <sonniss-cd.tsv>` range-fetches only the first ~90 s of each member (a deflated member is inflated as a stream and the download stops once 90 s are out), cuts a 40 s loop from 5 s in (a source-specific start where the opening is known to be off), crossfades the last 2 s into the first 2 s (equal power), normalizes to -24 LUFS with the round-1 limiter, encodes Vorbis q5 stereo 44.1 kHz into `picked/amb/beds/<bed>.ogg` and hard-links it as `picked/amb/<location-dir>/<n>.ogg` and `picked/amb/<weather>/<n>.ogg`; the raw cut is deleted. It writes `ambience.json` (per LOCATION and weather: the takes, their source year, pack and file, loop length, start, loudness, MB fetched; and `shared`, which beds serve several LOCATIONs). `amb_board.py` writes `amb-board.html`, a listening sample (Opus 32 kb/s previews).
- **Round 4 (D-1103 point 296), measured picks:** `r4_analyze.py` name-shortlists the one-shot library (`/home/irvan/airaider-assets/sound/sonniss-lib/`, 2,206 WAVs), the 2026 bundle, the round-2 extracts and Kenney (725 files across the six events) and measures each from one ffmpeg decode: trimmed length, attack (onset to peak), loudness (max 400 ms RMS, dBFS), spectral flatness (0 tonal, 1 noise), centroid (brightness), low share (energy under 200 Hz), tail share (energy after 0.3 s), centroid and dominant-pitch trends (second half / first half). `r4_peak.py` measures bomb and storm cuts from the loudest moment (the crack's centroid, the body's low share, and a buzz index: max / mean of the first 300 ms spectrum, high for a narrow tonal buzz). The candidates were chosen from the files passing each event's rule, then built through `picks.py` / `build.py` like every take; `r4_final.py` re-measures the files as built (`r4_final.json`).

## Result

### Final set: round 4 settled, round 5 ambience (D-1103 points 301-304)

**The sound effects (point 304 and after).** The designer, verbatim: "no need tick rows." then "you just pick i think ill trust u", and later "pick one each then done." and "no need final listen page. the only ones i need are the sound effect. for ambience i trust u".

So the set is now **one take per event: 75 files for 75 events**. `board.html` (1.8 MB) lists them, with no candidate badges. The changes:
- **Round-4 candidates.** Claude's measured picks stand, with no swaps: hit-big A, bomb C, cast-storm A, fail C, and A for each loot tier.
  - The numbers gave no runner-up a clear case over its pick.
  - The round-4 table above records what each pick beat.
- **Cries.**
  - cry-man and cry-woman keep their candidate B: the Gamemaster battle shout (0.88 s) and attack (0.60 s). These are one adult voice each, quick to the peak and not anime. They replace the anime takes.
  - cry-monster keeps take 1, the orc attack, as the most general.
- **Other events that had two or three takes** keep take 1:
  - hit-flesh: the medium punch. The heavy one overlaps hit-big.
  - hit-jelly: the blood squelch. The sci-fi liquid hit is dropped.
  - swing-light, step-dirt, step-stone: take 1.
  - shot-bow: the arrow landing.
  - kill: the blow, the "Enemy Death" blast.
- **The round-1 ambience and weather loops leave `sounds.json`** (amb-* and wx-rain, wx-wind, wx-fog, wx-snow, and the wx-storm loop). Place and weather beds now live in `ambience.json`. The storm's thunder roll stays as an effect, renamed `thunder`. The fire loop stays.
- **Licences:** 32 Kenney (CC0), 33 Sonniss 2026, and 10 from the Sonniss bundles of 2015-2023.

**The weather (point 301).** One loop per kind, as the designer picked:

| Kind | Take | Source |
|---|---|---|
| rain | 2 | Soundopolis Rain Medium (2015) |
| storm | 2 | Mechanical Wave Heavy Wind Thunder Rain (2015) |
| fog | 2 | aXLsound Scottish Highlands air tone (2020) |
| gloom | 1 | Bottle Rocket Drone Horror Swirling Wind (2016) |
| snowfall | 2 | Borys Peter wind winter open space (2019) |
| cold | 2 | 344 Audio Strong Wind Gusts Arctic (2023) |
| sandstorm | 2 | Soundrangers wind desert (2018) |
| ashfall | 1 | Gregor Quendel Designed Fire Winds (2018). Claude's choice: ash falls dry, and the 2020 take reads as rain. |
| dusty | 1 | Systematic Sound field wheat dry sizzle (2024) |
| smoky | 2 | UberDuo woodstove (2024) |

Each is `picked/amb/<kind>/1.ogg` at -24 LUFS. The other takes are deleted.

**The places (point 302).** The designer, verbatim: "i think you should pick the sounds actually. in general, prefer background sounds thats like ambience. for example, vampires wood creek is way too loud." Then: "you can use the same sound for multiple locations if needed".

- **The rule.** `amb_measure.py` measures every encoded bed:
  - **short-term range:** the 95th minus the 10th percentile of 3 s RMS;
  - **crest factor:** peak minus RMS;
  - **onsets:** 50 ms frames at least 10 dB over the median of the second before them;
  - **foreground prominence:** the loudest 400 ms minus the median 400 ms.

  A bed passes at **range ≤ 6 dB, crest ≤ 24 dB, onsets ≤ 6 a minute and foreground ≤ 7 dB**, and must carry no voices, crowds or hammering by name.

  The calibration case, the stronghold/vampires wood creek, fails three of the four: range 8.3 dB, crest 21.2 dB, 43.8 onsets a minute, foreground 9.3 dB. Of the 279 measured beds, 105 passed.
- **The pick.** Each LOCATION gets **one bed**. Where one or both of its round-3 beds pass, it keeps the steadier: 64 kept their first bed and 73 their second. Where neither passed, the bed is a hand-picked passing replacement that fits the place: **93 LOCATIONs were replaced**.
  - The replacements reuse proven steady beds, as the designer allowed. The most used are soft desert day ×8, hurricane wires ×7, blizzard ×7, the stone entrance-hall room tone ×7 and a quiet room tone ×6.
  - 22 new candidates were fetched (0.81 GB) and measured. Five passed and serve 16 LOCATIONs: a constant treeline breeze, an airy cavern drone, a wide distant shoreline, the 2026 Norway highlands and the approved 2026 fire loop.
  - Four LOCATIONs whose only passing round-3 bed was the tannery hammer were replaced as well. Hammering in front counts as an event.
- **The result.** Across the 230 chosen beds: median range 2.6 dB (max 5.8), median crest 14.7 dB (max 23.7), median onsets 0 a minute (max 6), median foreground 3.6 dB (max 6.9). Every bed's numbers, and those of the round-3 beds it beat, are in `ambience.json`.
- **The level.** Place beds are re-leveled to **-30 LUFS, 6 dB under the weather layer (-24 LUFS)**. That keeps the bed a background, lets the weather read on top, and leaves the one-shots (-16 LUFS) 14 dB clear. They were re-encoded from the round-3 loops, a second Vorbis q5 generation.
- **The files.** `picked/amb` is now one `<location-dir>/1.ogg` per LOCATION and one `<kind>/1.ogg` per weather kind, hard links into `beds/` (100 place beds, 10 weather): 68 MB. 835 old files were deleted. `amb_r5.py` does all of it and rewrites `ambience.json`.
- **Still weak, by fit rather than by steadiness:**
  - Steady room tones stand in for halls, manors and dungeons. These are the modern stone entrance hall, a quiet flat, a UK bedroom, a basement, and the "torture chamber" tone with its light hum.
  - The constructs' factory and machine-hall loops are modern.
  - Village life is reduced to birdsong and goats (settlement/soldiers, settlement/slavers and settlement/ensorcelled-thralls get "rural background").
  - Burning places use the designed fire loop.
  - Many Wastes share two desert winds.
  - Ruins in the open lean on wind beds.
  - `amb-board.html` is stale: round 3's sample. No ambience page is needed now.

### Round 4: candidates picked by measuring the audio (D-1103 point 296)

The designer, verbatim: "for the A/B/C wait until sonnis done so we have more options, the ones you pick are still kinda weird. same with hit-big". So round 2's candidates are gone. bomb, cast-storm, fail, hit-big and the two cries have 5 candidates each, and the four loot tiers have 4 each. The approved anime cries stay as numbered takes. The set is now **138 files for 89 events (46 candidates)**, and `board.html` is 10.4 MB.

The numbers below come from the built file, the cut the player hears. The current hit-medium (also crit) measures 0.89 s, attack 9 ms, centroid 2,425 Hz, low share 0.08.

| Event | Cand | Source (year, pack / file) | Length | Attack | Flatness | Centroid | Low share | Other |
|---|---|---|---|---|---|---|---|---|
| hit-big | **A** | 2015 NoizBoy Hong Kong Action Kit / Seq 2.1 Hit #3 | 0.27 s | 34 ms | 0.001 | 80 Hz | 0.98 | |
| hit-big | B | 2018 The Chris Alan Hand-to-Hand Combat / Deep Punch 02 | 0.18 s | 26 ms | 0.030 | 383 Hz | 0.92 | |
| hit-big | C | same pack / Body Slam Floor 08 | 0.44 s | 116 ms | 0.009 | 144 Hz | 0.94 | |
| hit-big | D | 2020 Shapeforms Hit & Punch / PUNCH_PERCUSSIVE_HEAVY_06 | 0.14 s | 34 ms | 0.003 | 169 Hz | 0.86 | |
| hit-big | E | 2019 Red Libraries Bodyfall / Dirt M4 Close Hard Impact 10 | 0.55 s | 68 ms | 0.034 | 622 Hz | 0.59 | |
| bomb | A | 2017 Gamemaster Explosion Sound Pack / explosion_large_08 | 1.19 s | 236 ms | 0.010 | 200 Hz | 0.81 | tail 0.45, buzz 83 |
| bomb | B | 2024 David Dumais Explosion SFX / Medium Realistic Explosion 15 | 1.18 s | 86 ms | 0.021 | 338 Hz | 0.80 | tail 0.38, buzz 90 |
| bomb | **C** | 2019 Airborne Sound Battlefield Howitzers / C3 Distant Shot Explode Crack | 1.18 s | 21 ms | 0.001 | 210 Hz | 0.77 | tail 0.31, body low 0.94 |
| bomb | D | 2017 Gamemaster / explosion_large_no_tail_03 | 1.04 s | 207 ms | 0.006 | 212 Hz | 0.78 | tail 0.24 |
| bomb | E | 2023 BluezoneCorp Detonation / explosion_mortar_002_01 | 1.15 s | 60 ms | 0.006 | 324 Hz | 0.64 | body low 0.21 (thin) |
| cast-storm | **A** | 2023 InspectorJ Essentials Thunder / Thunder_Extremely-Close_03 | 1.78 s | 95 ms | 0.001 | 392 Hz | 0.42 | tail 0.64, buzz 92 |
| cast-storm | B | 2018 Soundrangers Thunder / thunder_mountainous_big_crack_02 | 1.78 s | 61 ms | 0.000 | 388 Hz | 0.35 | loudest crack, buzz 77 |
| cast-storm | C | 2019 InspectorJ 44.1 General / Thunder_Very-Close_Rain_08 | 1.76 s | 75 ms | 0.000 | 391 Hz | 0.34 | rain under it, buzz 52 |
| cast-storm | D | 2020 David Dumais Electricity Magic 1 / Magic_Spells_Impact_Electricity25 | 1.79 s | 166 ms | 0.108 | 1,702 Hz | 0.63 | buzz 204: the most tonal, the error-sound risk |
| cast-storm | E | 2018 Gamemaster Magic and Spell / electric_surge_blast_04 | 1.39 s | 389 ms | 0.201 | 2,342 Hz | 0.39 | a noisy crackle, buzz 75 |
| fail | A | 2017 Double Trouble Tools and Wood / Old Lock Fiddling | 0.96 s | 368 ms | 0.003 | 910 Hz | 0.19 | a lock rattled that will not turn |
| fail | B | 2023 InspectorJ RPG Orchestral / Failure_01-10_Ensemble-Small_DRY | 0.95 s | 264 ms | 0.000 | 689 Hz | 0.16 | falls (pitch trend 0.14) |
| fail | **C** | 2019 3maze Doors / door_big_close_001 | 0.81 s | 128 ms | 0.055 | 695 Hz | 0.81 | dull, falling (centroid trend 0.23) |
| fail | D | Kenney Impact / impactWood_heavy_000 | 0.31 s | 3 ms | 0.000 | 109 Hz | 1.00 | the dullest thud |
| fail | E | Kenney RPG / doorClose_4 | 0.58 s | 109 ms | 0.008 | 464 Hz | 0.36 | falls (pitch trend 0.42) |
| loot-common | **A** | 2019 3maze UI FX / marimba_tone_007 | 0.41 s | 110 ms | 0.000 | 1,682 Hz | 0.00 | one clean tone |
| loot-common | B | 2026 Cinematic Sound Design UI / Ting Coins | 0.86 s | 51 ms | 0.015 | 1,386 Hz | 0.00 | |
| loot-common | C | 2023 CB Sound Design Coins / handling_coins_7 | 0.36 s | 114 ms | 0.029 | 11,851 Hz | 0.00 | coins, very bright |
| loot-common | D | 2019 Shapeforms The Mint / Coins_Drop_Carpet_06 | 0.56 s | 207 ms | 0.028 | 14,465 Hz | 0.00 | coins, very bright |
| loot-rare | **A** | 2019 The Chris Alan Gliss Bliss / Bell Guitar Gliss Up 01 | 1.53 s | 150 ms | 0.001 | 677 Hz | 0.01 | |
| loot-rare | B | 2019 InspectorJ Piano Mallet / MetalMallet Gliss Mid Asc (cut 1.6 s) | 1.26 s | 222 ms | 0.013 | 715 Hz | 0.24 | pitch rises (6.0) |
| loot-rare | C | 2015 Eiravaein Works Start Select / set1 strings ethnic plucked aura | 1.69 s | 455 ms | 0.003 | 954 Hz | 0.01 | pitch rises (1.56) |
| loot-rare | D | 2026 Sonic Bat Music Boxes / Music Box C 059 | 1.58 s | 74 ms | 0.005 | 1,532 Hz | 0.00 | falls |
| loot-epic | **A** | 2018 Sounds Visual Flat Design / Ascending Harp Glissando (cut 2.5 s) | 2.40 s | 689 ms | 0.000 | 370 Hz | 0.10 | |
| loot-epic | B | 2023 CB Sound Design Dreamcatcher / Harp_Glissando_10b (cut 2.5 s) | 2.50 s | 810 ms | 0.000 | 468 Hz | 0.20 | |
| loot-epic | C | 2026 Sonic Bat Music Boxes / Music Box A 013 | 2.10 s | 36 ms | 0.000 | 1,677 Hz | 0.00 | |
| loot-epic | D | 2018 CB_Sounddesign Activation UI / Bell_10_b | 1.18 s | 62 ms | 0.000 | 758 Hz | 0.00 | one bell |
| loot-legendary | **A** | 2023 InspectorJ RPG Orchestral / Discovery_01-03_Organ-A_WET (cut 3.5 s) | 3.49 s | 2,518 ms | 0.000 | 716 Hz | 0.21 | a swell, pitch rises (2.0) |
| loot-legendary | B | 2019 Airborne Sound Crisis Accents / Hit, Chime, Resonant Hit, Tinkle (cut 3 s) | 2.96 s | 112 ms | 0.001 | 70 Hz | 0.99 | a boom under a chime |
| loot-legendary | C | 2023 InspectorJ RPG Orchestral / Mystery_01-11_Ensemble-Large_WET (cut 3.5 s) | 3.49 s | 1,868 ms | 0.001 | 533 Hz | 0.50 | falls: reads as mystery |
| loot-legendary | D | 2024 Mechanical Wave SFX Collection / Metallic Bell 22 (cut 3 s) | 2.76 s | 281 ms | 0.006 | 6,561 Hz | 0.00 | a bright handbell |
| cry-man | A | 2020 344 Audio Medieval Battle / Male Warrior 2 Scream Shout 3 | 1.12 s | 382 ms | 0.001 | 1,123 Hz | | |
| cry-man | **B** | 2017 Gamemaster Human Vocalizations / voice_male_b_battle_shout_short_09 | 0.88 s | 132 ms | 0.007 | 1,539 Hz | | short tail (0.27) |
| cry-man | C | 2016 SoundBits Screams & Shouts 2 / Male_Grunt-Shout_317 | 0.90 s | 605 ms | 0.010 | 1,361 Hz | | |
| cry-man | D | 2023 344 Audio Screaming / Male Serial Killer Attacking 1 | 0.68 s | 201 ms | 0.006 | 1,324 Hz | | |
| cry-man | E | 2019 Articulated Sounds Fight Vocalizations / David Grunt Special Power 03 | 1.46 s | 1,210 ms | 0.016 | 1,111 Hz | | a slow build |
| cry-woman | A | 2020 344 Audio Medieval Battle / Female Warrior 3 Scream Shout 3 | 0.46 s | 285 ms | 0.003 | 1,092 Hz | | |
| cry-woman | **B** | 2017 Gamemaster Human Vocalizations / voice_female_a_attack_02 | 0.60 s | 121 ms | 0.002 | 1,181 Hz | | |
| cry-woman | C | 2018 Articulated Sounds Universal Emotes / Ashley Fight Grunt Big 02 | 0.61 s | 343 ms | 0.005 | 1,456 Hz | | |
| cry-woman | D | 2023 344 Audio Screaming / Female Scream in Pain Wounded 2 (cut 1 s) | 0.98 s | 198 ms | 0.001 | 1,550 Hz | | a pain scream |
| cry-woman | E | 2019 AudioDesire Voice Pack Emma / Female_Pain_20 | 0.56 s | 257 ms | 0.000 | 1,376 Hz | | a pain cry |

**Claude's picks (bold above), and why:**
- **hit-big A.** It is the lowest and fullest (centroid 80 Hz against hit-medium's 2,425 Hz; low share 0.98 against 0.08), it is short, and it hits fast.
- **bomb C.** It has the fastest attack (21 ms), the fullest body (low share 0.94 after the crack) and the shortest tail of the full-bodied takes. B is the realistic runner-up. E is thin.
- **cast-storm A.** It is a crack followed by a rumble (tail 0.64), with a low buzz index. D is the only narrow-band, tonal one (buzz 204), the profile of the round-1 "error sound".
- **fail C.** A heavy door shutting (0.81 s, dull, falling, low share 0.81) reads as "the way stays shut". A is the literal "lock will not turn". B is the musical sting.
- **Loot: common A, rare A, epic A, legendary A.** Length and fullness grow up the tiers: 0.41 s, then 1.5 s, 2.4 s and 3.5 s. All four are tonal (flatness ≤ 0.001). Legendary A is the only one that swells and rises. The brightness rule does not hold: the harp and organ takes are darker (370-716 Hz) than the common marimba (1,682 Hz). Trend measures put only a few takes as clearly rising (rare B and C, legendary A).
- **Cries: man B, woman B.** One voice each, short (0.88 s and 0.60 s), quick to the peak, adult, not anime. The 344 "Medieval Battle" takes (A) are the most medieval in name but slower to peak.

**Thin spots:**
- The library has few fantasy reward jingles. The loot tiers lean on harp, marimba, bell and music-box glissandos and two InspectorJ orchestral cues.
- Women's cries: only three are real battle cries (A to C). D and E are pain cries.
- Every pick is still unheard; the designer's listen decides.

### Round 3: two ambience loops per LOCATION and per weather (D-1103 point 295)

The designer, verbatim: "ok since its only 17 gb more, lets try 2 per location + 2 per weather. ok go and download all the one shots and those."

**Counts.**
- **Locations:** 230 LOCATIONs × 2 = 460 location takes, from 264 distinct recordings. 141 recordings serve one LOCATION, 68 serve two, 37 three and 18 four (none more).
- **Weather:** 10 kinds × 2 = 20 weather takes; `clear` has no layer.
  - The 5 approved round-1 loops are kept as take 1 and copied as they were: rain, storm, fog, snowfall and cold. Cold takes the approved chimney wind.
  - 15 weather loops are new: the second takes, plus gloom, sandstorm, ashfall, dusty and smoky.
- **Loop lengths:** loops are 40 s. 20 beds (38 LOCATION takes) are 17-29 s because their source files are that short; the cave drips, the bridge wind and the steam vent are among them. Four kept weather loops run 18-30 s.
- **Seams:** all 279 encoded beds were checked. One seam (c_underground_wind) steps slightly above the 99.5th-percentile sample step; it is inaudible on paper (about -38 dBFS).
- **Loudness:** 27 sparse or peaky loops stay under -24 LUFS, because the limiter takes at most 2 dB. They are cave drips, crackling fires, creaks and a few others.
- **Fetched:** 14.1 GB in total, against the ~17 GB the designer allowed. About 3.9 GB of that was wasted: one range request (the 2020 zip, near its 4 GB mark) came back as a whole-file 200 and was read in full before the guard existed. The script now refuses any reply that is not a 206 with the right Content-Range. The useful fetch was about 10.2 GB.
- **Size:** 188 MB in `picked/amb`. The LOCATION and weather files are hard links into `beds/`.

**Reuse (4 LOCATIONs each, the most):**
- underground wind, hell swarm drone, solemn resonant drone, stone tension drone, tawny owls at night
- the far and near church bells (2026), the stone entrance-hall room tone, the house wood creaks, the tannery hammer
- the horse pasture, the bridge wind, the desert canyon, the soft desert day, soft whistling gusts
- the Ivo campfire (2026), the Stefano Cremona campfire, the Mongolian camp fire

The full map is `ambience.json` → `shared`.

**Licence.** All ambience comes from the Sonniss #GameAudioGDC bundles: 2015 (23 beds), 2016 (17), 2017 (49), 2018 (45), 2019 (30), 2020 (54), 2023 (28), 2024 (16) and 2026 (22). The terms are royalty-free for commercial use, no attribution, no resale as sounds and no AI training.

**Thin spots and weak matches:**
- **Taverns, markets, festivals:**
  - There is no medieval crowd. settlement/soldiers and settlement/bandits use a modern English pub crowd, whose words may be heard.
  - otherworld/bandits (the fey market) uses a Nigerian crowd, and otherworld/slavers (the demon bazaar) a South African one.
  - settlement/spirits (the festival village) has only birdsong and goats: no music or fair.
- **Dungeons and castles from modern room tones:**
  - caves-undercity/vampires and sanctum/greenskins use a neutral basement.
  - caves-undercity/inquisitors uses a "torture chamber" room tone that includes a light hum.
  - settlement/cultists, settlement/inquisitors, stronghold/cultists, sanctum/eldritch and sanctum/inquisitors use UK house and flat room tones.
  - wastes/vampires and stronghold/ensorcelled-thralls use an entrance-hall room tone.
- **Constructs with modern machines:**
  - caves-undercity/constructs and stronghold/constructs use a 1945 exciter machine and an air-compressor hall.
  - waterside/constructs uses a waterworks contact mic.
- **Volcanoes and fire:** one Ethiopian volcano, the Kilauea lava wind and two designed volcanic drones are spread over mountains/demons, wilderness/demons, wastes/demons, waterside/demons and the dragons.
- **Desert:** five desert-wind recordings cover the 23 Wastes, most of them three or four times.
- **Swamps, tar and ooze:** tropical frog choruses, plus a "dry ice bubbling" loop for wilderness/slimes, wastes/slimes and sanctum/slimes.
- **Off-mood matches:**
  - wastes/mermen (the dead oasis) uses a lively savanna waterhole.
  - mountains-frozen-north/plants uses snowy birds plus a geyser.
  - otherworld/skeletons (the grey shore) uses calm surf plus a death-scene drone.
- **Otherworld:** it leans on sci-fi-made designed ambiences (Orgallone, Fox Space Ambiences, Galactic Wind), which may read as space.
- **The Mongolian camp:** it is used 4 times for orc camps and has quiet, distant talk.

**amb-board.html (8.3 MB) is a listening sample, not the whole set.**
- It holds all 20 weather takes.
- It holds both takes of 14 LOCATIONs across the 10 types. Seven of them are the thinnest matches above: the volcano, two dungeons, the tar pits, the tavern, the festival and the fey market.
- The previews are Opus 32 kb/s; the set itself is Vorbis q5. A place and a weather can play together.

### Round 2: the designer's listen (D-1103 point 294)

The designer, verbatim: "crit sound is too annoying. i think hit-medium can be used for it. hit-big should be hit-medium. bomb bad, too long. cast storm bad, its error sound. charge up not needed. the "cries" can be used to start a boss fight -- they use their battle cry animations. boss intro not needed. fail sound bad on check. loot sounds bad ... te rest are good."

- **crit** now uses the hit-medium take (Epic Stock Media Anime Game, "Combat Punch Impact Light Hit Delay Crunchy Vintage Quick Smack 05").
- **charge-up and boss-intro** are dropped (from the picks, `sounds.json`, the board and the event map below).
- **cry-man, cry-woman and cry-monster** also mark the start of a boss fight: the boss plays its battle-cry pose with the cry. Their use lines say so.
- **hit-big** is unchanged while the designer's meaning ("hit-big should be hit-medium") is asked back.
- **Rejected takes replaced by three candidates each** (all new, all from `sonniss-extra/`; the takes the designer kept are unchanged, same file names):

| Event | Candidate A | Candidate B | Candidate C |
|---|---|---|---|
| bomb (cap 1.2 s) | 2017 Gamemaster Audio, Explosion Sound Pack: explosion_large_no_tail_03 (1.06 s) | 2020 David Dumais, Magic Sound FX Pack 1: Magic_Explosion_Short19 (1.05 s) | 2018 Olivier Girardot, Guns & Explosions: Explosion 8 (12 s, cut to 1.2 s) |
| cast-storm (from the crack, cap 1.8 s) | 2018 Soundrangers, Thunder: thunder_strike_03 | 2015 Soundopolis, Natures Fury Thunder: Thunder_Crack_Fienup_016 | 2019 InspectorJ, 44.1 General Library: Thunder_Very-Close_Rain_08 (rain under it) |
| fail | 2023 InspectorJ, RPG Orchestral Essentials: Failure_01-10_Ensemble-Small_DRY (0.97 s) | 2023 InspectorJ, RPG Orchestral Essentials: Failure_05-01_Piano-A_DRY (1.96 s) | 2023 David Dumais, Melee Weapons Pack 1: WOODImpt_Impact Wood 23, pitched down (a thud) |
| loot-common | 2020 The Sound Pack Tree, Money: Drop Couple of Gold Coins on Coins 03 | 2019 3maze, UI FX: marimba_tone_007 | 2017 Gamemaster Audio, Fun Casual Sounds: collect_item_14 |
| loot-rare | 2016 Mechanical Wave, Toys: Xylophone Toy Stick Gliss Up (cap 1.5 s) | 2019 The Chris Alan, Gliss Bliss: Bell Guitar Gliss Up 01 | 2019 The Chris Alan, Gliss Bliss: Xylophone Gliss Up Down Flourish Slow 01 (the rising half) |
| loot-epic | 2018 Sounds Visual, 50 Flat Design SFX: Ascending Harp Glissando (cap 2.5 s) | 2023 CB Sound Design, Dreamcatcher: Harp_Glissando_10b (cap 2.5 s) | 2019 Sound Spark, Magic Spells Buffs and Attacks: Ice_Spell_Buff_Positive_02 |
| loot-legendary | 2023 InspectorJ, RPG Orchestral Essentials: Discovery_01-03_Organ-A_WET (cap 3.5 s) | 2019 Airborne Sound, Crisis Accents: "Impact, Hit, Chime, Resonant Hit, Chime Accent, Tinkle" (cap 3 s) | 2019 Chris Logsdon, Ambient Puzzle SFX: Success 2a |
| cry-man (added beside the 2 kept anime takes) | 2020 344 Audio, Medieval Battle: Male Warrior 2 Scream, Shout 3 | 2017 Gamemaster Audio, Human Vocalizations: voice_male_b_battle_shout_short_09 | 2019 Articulated Sounds, Fight Vocalizations: EMOTE David, Anger Fight Grunt Special Power 03 |
| cry-woman (added beside the kept anime take) | 2020 344 Audio, Medieval Battle: Female Warrior 3 Scream, Shout 3 | 2017 Gamemaster Audio, Human Vocalizations: voice_female_a_attack_02 | 2018 Articulated Sounds, Universal Emotes: EMOTE Ashley, Anger Fight Grunt Big 02 |

Thin spots in the 2015-2024 index: few files sound like a fantasy reward (the RPG Orchestral pack has only Discovery, Mystery and two Failure files in the sampler), so the loot rows lean on harp, xylophone, marimba and bell glissandos plus a coin drop; loot-epic C and loot-legendary B and C are designed sounds that may read modern. Women's battle cries are only these three plus the kept anime take. All picks are by name and length only, still unheard.

Now **120 files for 89 events** (27 candidates among them); `board.html` is 10.1 MB, all 120 decode in Chromium, no horizontal scroll at 400 px. Licenses: 37 Kenney (CC0); 56 Sonniss 2026; 27 from the Sonniss GDC bundles 2015 (1), 2016 (1), 2017 (4), 2018 (4), 2019 (8), 2020 (4), 2023 (5), all on the same terms (royalty-free, commercial use, no attribution, no resale as sounds, no AI training).

| Section | Events | Files (candidates) |
|---|---|---|
| Fights | 37 | 55 (12) |
| Checks | 14 | 24 (15) |
| Walk and world | 22 | 25 |
| The board and home | 5 | 5 |
| The UI | 11 | 11 |

### Round 1

**103 files for 91 events** (the brief asked for 60-80 files; the event list itself is 91 events, so one take each is already 91; second and third takes went only to the most repeated sounds: flesh hits, light swings, jelly hits, bow, kill, dirt and stone steps, men's and monsters' cries, the boss intro, storm thunder). Total 7.6 MB of `.ogg`.

| Section | Events | Files |
|---|---|---|
| Fights | 39 | 48 |
| Checks | 14 | 14 |
| Walk and world (steps, rustle, 10 ambience loops, 5 weather + a thunder one-shot, fire) | 22 | 25 |
| The board and home | 5 | 5 |
| The UI | 11 | 11 |

Licenses: 37 files Kenney (CC0 1.0); 66 files Sonniss #GameAudioGDC 2026 (royalty-free, commercial use, no attribution; the EULA, `sonniss-gdc2026/License - GDC Game Audio.pdf`, forbids selling the sounds as they come and using them to train AI; shipping them inside the game is allowed).

Loudness: long one-shots land at -16 LUFS; short transients (steps, clicks, ticks, latches, coins) land 2-11 dB under it, because the limiter takes at most 4 dB; their mix levels live in the vary volume, so they need no further gain. All loops land at -24 LUFS. Quiet field recordings were raised a lot (Mountains +19 dB, Wilderness +15 dB): their noise floor rises with them.

**Weak or missing matches (what stands in):**
- Bow / crossbow: none in the packs. Stand-ins: a cartoon "Arrow Hit Rattle" and a whip crack (as the string).
- Gun shot: none. A Christmas-cracker bang, pitched down.
- Bone hit: none. A crushed ice block (a crunch), pitched up.
- Jelly hit: a blood-splat squelch and a sci-fi liquid bubble hit.
- Water / mud step: a cut from "Flip Flops FFW003" (likely wet slaps; the cut was found by an onset finder, unverified).
- Mark: a metal file tap (a tink).
- Send-off march: no drum or horn in the packs. A church bell (a departure bell) stands in.
- Homecoming fanfare: no fanfare; a short crowd cheer (a Spanish club crowd).
- Merc downed: a bass "downer" sting; no pain voices that fit both genders (one female dying grunt exists, left out).
- Battle cries come from "Anime Fight Voices" (men: a yell and an "Ai yah"; women: one take, an elf-princess yell): the anime style may not fit.
- Ambience stand-ins: Caves / Undercity is a sci-fi "Dark Industrial Ambience" (no cave drips in the packs); Ruins is a ghostly "Evil Spell Ambience"; Stronghold is sparse dark wooden knocks ("Vampire's Prison"); Settlement is a modern pub crowd (the words may be heard); Mountains / Frozen North is summer highland wind with birds and insects; fog is a tonal synth loop ("Mystic Forest"); snow is a designed wind loop.
- Sci-fi flavour risk: heal and buff are designed UI sounds. (Round 1's storm cast and charge-up were electric arcs: the storm cast was turned down and re-picked, the charge-up dropped.)

**The code's current `Sfx` names, mapped:** click → click; hover → hover; arm → confirm (or pick-up for drags); deny → deny; swing → swing-light / swing-heavy; hit → hit-<material> plus hit-small/medium/big by the hit's share of HP (`k`); crit → crit over the hit (now the hit-medium take); miss → miss; coins → coins-few / coins-pile by `n`; coin → coins-few; heal → heal; shield → ward; statusBad → debuff-weaken / poison / stun / mark; statusGood → buff; deathsDoor and a merc's death → merc-downed; a foe's death → kill (both takes layered: the blow, then the body); round → cutin; turn → no sound (a turn plays its attack's own sounds); win → loot-rare or level-up (no fight-won fanfare in the set); a boss fight's start → the boss's cry-man / cry-woman / cry-monster with its battle-cry pose (charge-up and boss-intro are dropped); loss → merc-downed; success → pass; failure → fail; levelUp → level-up.

## Verdict

Done. The free packs cover every presentation and UI event:
- 75 sound effects, one take each, settled by the designer's listens on the Quest Sound Board (https://claude.ai/artifact/KgcwReQzBf3sMGNfrhKf6L; `board.html` is gitignored, rebuilt by the two scripts) and Claude's measured picks;
- one steady background bed per LOCATION;
- one loop per weather kind.

What failed was picking by file name alone. Twice the designer heard "weird" candidates (an electric arc that sounded like an error, a wood creek that was all foreground). What worked was measuring each file: attack, centroid, flatness and buzz for effects; short-term range, crest, onsets and foreground prominence for beds.

## Next

The quest player (presentation-plan.md, "The build", item 5) wires `sounds.json` (75 effects, one take each) and `ambience.json` (a place bed per LOCATION at -30 LUFS, a weather loop per kind at -24 LUFS) in. Weak fits (the modern room tones and machines, the village beds) can be swapped by editing `amb_r5.py`'s FALLBACK and re-running it.
