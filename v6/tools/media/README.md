# Finished pictures and sounds: from their folders into the game

The plan and the measured numbers: [v6-media.md](../../../docs/design/v6-media.md). What is here:

| | |
|---|---|
| `sets.json` | every set: where its finished files lie, what they are called in the game, which packs they go into. **The only place that knows folders** |
| `names/` | lists name → file, for sets whose files have names that say nothing |
| `Media` | the library both sides share: keys, the table of sets, packs, and the three places a file can come from (made in play, loose, packed) |
| `Packer` | makes and checks the packs |
| `cut_people.py` | cuts the sheets of mercs and thralls into a splash and four faces |
| `sound_lists.py` | joins the lists of sounds and music into `content/sound` |
| `measure.sh`, `proof.txt` | lets the game measure itself with real files |

In the game: `apps/game/Pictures` (the loader) and `apps/game/Sound` (sounds, voices, music).

## A new or changed file

1. **Put the finished file into its set's folder,** as WebP (`/to-webp`) or Ogg, in small letters, digits and dashes. Nothing else is needed: a game started from the project reads the folders and shows it at the next start.
2. **See what it is called:** `dotnet .build/bin/Packer/debug/Misfits.Packer.dll list tools/media/sets.json relics`. Whoever draws it asks for that key: `pictures.Show("relics/melee-2-1", drawn: 0.5f)`.
3. **A sound or a piece of music** is put into the assets repo's own list first (`sound/sounds.json` there; music: [its guide](../music/README.md)), then `python3 tools/media/sound_lists.py`. It stops when a file is missing or belongs to no name.
4. **A new mercenary or thrall:** the finished sheet goes to `airaider-splash-v6/keyed`, then `python3 tools/media/cut_people.py <race-gender/look>`. About one sheet in 200 was painted without the cyan line; it is named and has to be cut by hand.

## A new set

One entry in `sets.json`:

```json
{ "set": "relics", "group": "relics", "from": [
  { "folder": "assets/relics", "files": "(.+)\\.webp", "key": "relics/$1", "small": true }
] }
```

- `folder` begins with one of the `places` at the top. `files` is a pattern over the path below it, and must fit the whole of it.
- `key` begins with the set's name; `$1`, `$2` are the pattern's groups. With `names` the pattern is no pattern: `$1` is filled in from the list.
- `small` also packs a copy a quarter as wide and high: for pictures of which many are on the screen at once. The loader takes it by itself.
- `group`: sets of one group share their packs. Files that change together belong together.

## Packing

```bash
. tools/env.sh; dotnet build tools/media/Packer -c Release -v q
flock /tmp/airaider-heavy.lock dotnet .build/bin/Packer/release/Misfits.Packer.dll pack tools/media/sets.json <folder of packs>
dotnet .build/bin/Packer/release/Misfits.Packer.dll check tools/media/sets.json <folder of packs>
```

- **It always adds to the packs that are there,** so keep the last released ones: only then does an update stay small.
- A set that grew by more than a tenth stops it, until `--grown <set>` says that it is meant.
- `--only <list>` packs the keys that begin with a line of the list, and nothing else: for tests, into a folder of their own.
- **The whole game** has not been packed yet (about 43 GB; wait for the room). Before it: cut all people (`cut_people.py`, 40 of 6,222 are done; about 30 by hand), then `pack` without `--only` into `/mnt/work/airaider/airaider-data/v6-packs`, then `check`.
- The game looks for a folder `packs` beside its program, or where `-- --packs=<folder>` says.
