# The v6 sound guide

What to build is in [the sound design](../../../docs/design/sound.md): every moment, its sound, its timing and level. This page is the data, the files and how to change them.

## What is here

In `v6/apps/game/sound/`, written by `export.mjs` but for the three it names below (never edit them by hand):

| File | Holds |
|---|---|
| `sounds.json` | every sound by name: `files` (its takes), `bus`, `pitch` and `volume` (the low and high each play draws from), `loop`, `tune` |
| `places.json` | by location: its background (`bed`), whether it is mostly open air (`open_air`), each room's `cover`, `ground` and `detail`, each curio's `thing` and its action by skill (`acts`). `bed` and `detail` are sound names as they stand; the others are bare words |
| `units.json` | `foes` by `<type>--<archetype>[--elite\|--boss]`: weapon, body, voice; `looks` by the id in `v6/tools/merc-looks/installed.json`, mercs and thralls: weapon, body |
| `work.json` | the word for each person's work, by unit table and id; `quiet` has no sound. Written by E-0729's `label_work.py write` |
| `covers.json`, `land-beds.json` | what each kind's cage and bonds are made of, by star; the fort's background by land. Written by E-0729's `final.py` |
| `SOURCES.json` | where each sound's recordings come from and their licence |
| `audio/` | the files (505 Ogg Vorbis, 76 MB), a link into the private media repo (`tools/assets.txt`) |

`pitch` is a playback rate and `volume` a linear gain. Some sounds go a little over 1.

**Only in v6** (v5's table lacks them, the export takes them from E-0729): `cover-…`, `loot-epic-plus`, `work-…`, `build-…`, `wx:downpour`, `wx:blizzard`.

**Words with no sound on purpose:** `quiet` (work that makes none), `spell` (a spell plays its element), the actions `talk` and `threaten`, and `man` and `woman` as a thing or a voice: these play recorded voices.

**A unit's height** for its pitch: a merc's or thrall's `cm` in `v6/tools/merc-looks/installed.json`, an enemy's `height_cm` in `docs/design/enemy-concepts-data.json`.

The recorded voices are in the media repo too, at `v5/public/audio/voice/<set>/<clip>.ogg`, a set being `<archetype>--<man|woman>` or `thrall-<temperament>--<man|woman>`: `base`, `happy`, `angry`, `surprised`, `hurt`, `attack`, and two takes each of `job`, `quest` and `thanks`.

## In the game

`v6/apps/game/Sound/SoundPlayer.cs` plays them, from `v6/content/sound/sounds.json`, which `python3 v6/tools/media/sound_lists.py` makes out of `sounds.json` here and the content's sounds in the assets repo. It draws take, pitch and volume, muffles land and weather under a roof, keeps a crowd down, and lowers the music under a `tune`. Which sound a moment has is not its business: that is `Playback`'s table.

A good first slice: one quest of one location. Its background, weather and footsteps, then a curio check, then one fight.

## Changing something

- **A sound or a word changed in v5** (the designer's feedback comes from there): `node v6/tools/sound/export.mjs`, then commit `v6/apps/game/sound/*.json` here and the audio in `~/airaider/assets`. `--check` says whether v6 is behind v5. The export stops if any word lacks its sound.
- **New rooms, curios, enemies or looks:** add them to the design data, run E-0617's `label.mjs` (`run` with each of the two models, then `settle`, then `write`; it asks only for what is missing), then the export.
- **A look redrawn offline with another weapon** needs its word again: delete its answers in E-0617's `raw/`, then the same steps.
- **A new recording:** free for a paid game without credit, as all of today's are. Kenney, BigSoundBank and VSCO 2 CE are CC0; Sonniss GDC may ship inside a game, but not be sold as sounds or used to train AI. That is why the media repo stays private.
- When v6 has its own rooms and looks and v5 is no longer the source, drop the export and keep these files as the originals.

## Known gaps

- 1,586 of the 4,364 rooms have no picture read yet, so no `detail`; rerun the export once their art is in.
- The labels follow v5's names. A room, curio or enemy renamed in v6 loses its words until it is labelled again; the design page's fallbacks cover it meanwhile.
