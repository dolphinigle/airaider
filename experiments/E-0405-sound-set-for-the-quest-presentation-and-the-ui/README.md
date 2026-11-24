---
id: E-0405
title: The sound set for the quest presentation and the UI, from the free packs, on a sound board
date: 2026-11-24
status: running
type: lab
question: Does a set of about 70 files from the free packs (Kenney CC0, Sonniss GDC bundles) cover every presentation and UI event?
verdict:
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

## Result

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

Running: the designer's listen on the Quest Sound Board (https://claude.ai/artifact/KgcwReQzBf3sMGNfrhKf6L; `board.html` is gitignored, rebuilt by the two scripts) is the verdict.

## Next

The designer picks one of A/B/C in each "new" row (and answers what "hit-big should be hit-medium" means); the unpicked candidates leave `picks.py`, and the final set is recorded before the quest player wires `sounds.json` in.
