---
id: E-0405
title: The sound set for the quest presentation and the UI, from the free packs, on a sound board
date: 2026-11-24
status: running
type: lab
question: Does a set of about 70 files from the free packs (Kenney CC0, Sonniss GDC 2026) cover every presentation and UI event?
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

## Result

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
- Sci-fi flavour risk: the storm cast and the charge-up are electric arcs; heal, buff and the loot sounds are designed UI sounds.

**The code's current `Sfx` names, mapped:** click → click; hover → hover; arm → confirm (or pick-up for drags); deny → deny; swing → swing-light / swing-heavy; hit → hit-<material> plus hit-small/medium/big by the hit's share of HP (`k`); crit → crit over the hit; miss → miss; coins → coins-few / coins-pile by `n`; coin → coins-few; heal → heal; shield → ward; statusBad → debuff-weaken / poison / stun / mark; statusGood → buff; deathsDoor and a merc's death → merc-downed; a foe's death → kill (both takes layered: the blow, then the body); round → cutin; turn → no sound (a turn plays its attack's own sounds); win → loot-rare or level-up (no fight-won fanfare in the set); loss → merc-downed; success → pass; failure → fail; levelUp → level-up.

## Verdict

Running: the designer's listen on the Quest Sound Board (https://claude.ai/artifact/KgcwReQzBf3sMGNfrhKf6L; `board.html` is gitignored, rebuilt by the two scripts) is the verdict.

## Next

The designer listens and marks the takes to drop or re-pick; Claude re-picks those (or names a CC0 pack for bows, guns, a march drum) and records the final set before the quest player wires `sounds.json` in.
