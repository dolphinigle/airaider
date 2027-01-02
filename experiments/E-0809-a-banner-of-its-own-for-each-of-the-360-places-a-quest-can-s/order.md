# Order: a banner of its own for each place (E-0809; D-1103 points 4774, 4801)

A quest opens with its place's own moving banner instead of the one of its kind of land. The plate under the name stays the one of the kind. {{STATE}}

## Files

| Here | Goes to | What |
|---|---|---|
| `quest-ui/place-titles.json` | assets `v6/quest-ui/` | {{ROWS}} rows, key `place/<place>`, in the form of `titles.json`, with one new field: `plate`, the key in `plates.json` ({{JSON}} MB) |
| `quest-ui/place-titles/*.webp` | assets `v6/quest-ui/place-titles/` | {{PICS}} cut-outs, WebP 95, exact transparency ({{PICMB}} MB) |
| `quest-ui/titles/sound/b-*.ogg` | assets `v6/quest-ui/titles/sound/` | {{SOUNDS}} sounds ({{SNDMB}} MB) |
| `TITLES.txt` | into `TITLES` of `v6/tools/media/sound_lists.py` | what each sound was cut from; then run the script, it writes `sounds.json` with the licences |
| `sounds.json` | nowhere | the rows that script should write, to compare: key, licence, source recording |

The rows also use the sound `paper`, which is there already.

## Changes in the game (not tried out)

1. `v6/tools/media/sets.json`, set `quest-ui`: add `place-titles` to `(pieces|titles|plates|places|boss/bars)`; `places` can go with point 5. The pictures are found by the set's first line as it is.
2. `v6/apps/game/Playback/Titles/TitleRow.cs`: `TitleRow` gets `string? Plate = null` ("The key of its plate in plates.json; none: its own").
3. `v6/apps/game/Playback/Titles/Title.cs`, constructor: read the rows from `quest-ui/place-titles` when `name` begins with `place/`, else from `quest-ui/titles`; take the plate by `plates[_row.Plate ?? key]`. `KeyOf` needs no change: the pictures' names have a `/` ("place-titles/the-crypt-1").
4. `v6/apps/game/Playback/StopScene.cs`, `Opens`: `$"place/{show.Quest.Place.Name}"` instead of the look-up in `quest-ui/places`.
5. `v6/apps/game/Game.Tests/TitlesTests.cs`, `EveryTitleHasItsPicturesAndSounds`: go over both tables. Instead of `rows.Keys == plates.Keys`: the plates are exactly the `Plate ?? key` of all rows. A picture with a `/` is looked for under `quest-ui/`, as `KeyOf` does. New: every `Place` of the game has a row `place/<key>`.
6. Then nothing uses these any more: the 19 rows `place/<kind>` in `titles.json`, their pictures in `titles/` (not the plates), `places.json`, and the sounds `p-*` that no other row names. `plates.json` keeps its 19 `place/<kind>`.

## What it costs

- **On disk:** {{ALLMB}} MB more; point 6 gives about 20 MB back.
- **In memory:** only the banner being shown is open: {{MOST}} pictures at most, its plate included; unpacked {{RAM}} MB at most at full size (`{{RAMWHO}}`), before mipmaps and the plate. They are closed when it goes (`Sheet._ExitTree`).
- **The table** is read once, at the first quest opened: {{JSON}} MB of JSON. Not measured in the game. If it is felt, read it with what is loaded at the start.

## To make one again

In `experiments/E-0809-…`: change its line in `table-*.txt`, `python3 table.py`, move `raw/pics/<place>.png` away, `python3 draw.py <place>`, `python3 rows.py`, `python3 pack.py`. To move or turn only: `fixes.json` (explained at the top of `moves.py`), then `rows.py` and `pack.py`.
