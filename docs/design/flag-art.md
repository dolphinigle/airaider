# Flag art: the company's flag

How the company's flag is drawn, turned into cloth and put on things. Asked for in D-1103 points 2812, 2817 and 2822; what is left is to build it in v6: [FT-143](../future-todo.md). The general rules are in [art.md](art.md).

**Status: accepted (points 3623, 3624).** 100 patterns, 100 emblems and 16 colours for the player to put together; the rules of choosing: [new-company.md](new-company.md). To try it, moving: the page [The company flag](https://claude.ai/artifact/UiN9uFqBUfdp8UQs9McABf). How it was made: [E-0728](../../experiments/E-0728-the-company-flag-for-v6-patterns-and-emblems-to-pick-from-fi/README.md).

![Ten flags, built from the game's files alone](../img/flag/samples.jpg)

All of them: [the 100 emblems](../img/flag/emblems.jpg), [the 100 patterns](../img/flag/patterns.jpg).

**Style (point 3615):** emblems and patterns in clean lines and flat colour. **The cloth and the pole are painted (point 4388): a sewn hem with stitches, woven cloth, a timber pole; no ink line round the cloth.** Four woodcut styles were turned down.

## The files

`v6/flag/` (the assets repo; every folder has the link).

| File | What it is |
|---|---|
| `flags.json` | everything the game needs: the emblems and patterns by kind with their names, the 16 colours, the size's limits, the cloth's measures, the flag it starts with, the die's rules |
| `emblems/<name>.webp` | 100 cut-outs, white with pale grey shade and dark lines; the game gives the colour |
| `patterns/<name>-flying.webp`, `-hanging.webp`, `-long.webp` | 100 patterns for the flying flag (960 x 640), the banner (480 x 720) and the long banner (480 x 1680, point 3909: [all of them](../img/flag/patterns-long.jpg)): white where the second colour goes, clear elsewhere |
| `pole.webp` | a painted timber pole, 73 x 1500 (point 4388) |

## Putting a flag together

The six picks: pattern, emblem, two cloth colours, the emblem's colour, **the emblem's size (50% to 125%, a slider in steps of 5; point 3624)**.

1. Fill the cloth with the first colour; lay the pattern's mask on it in the second.
2. **Colour the emblem:** multiply the drawing by its colour, then take the lighter of that and the ink `#2b1712`, channel by channel. The lines stay dark on every colour.
3. **Place it:** fit it whole into `emblem_box` (its share of the cloth's width and height; on the banner the height without the tail), times the size; centred, on the banner a little above the middle. It never touches the edge, even at 125%.
4. **The cloth picture** (`cloth-flying.webp`, `cloth-hanging.webp`, `cloth-long.webp`; white, point 4388) lies over the dyed flag: its alpha is the shape, its colours are multiplied (divided by .93, so that plain cloth keeps its colour). No ink edge. The banner ends in two points (`tail`: how deep the cut is).
5. **The wind** is made live, not as frames: the long flag moves up and down more towards its free end, the banner sways towards its foot, with folds of light and shade on top. [E-0728](../../experiments/E-0728-the-company-flag-for-v6-patterns-and-emblems-to-pick-from-fi/README.md) `flag.js` (`flat`, `tint`, `wave`) is the model for the Godot shader; `overview.py` builds flat flags from the game's files alone.
6. **The die** deals all six, with colours far enough apart to see the emblem (`die`), and sizes of 80% to 115%. The player's own picks are never blocked.

**A new emblem:** six on a sheet, white on magenta, with the words of `prompts/emblems-1.txt`; then `cut.py`. **A new pattern:** a few lines in `patterns.js`; then `export.mjs` and `export.py`.

## Putting it on things

- **Never paint a flag, banner or crest into a picture** (points 2804, 2817). Draw a bare pole or a bare rod and write its place down; the game sets the flag there.
- **Flying:** tie `at` to the pole a little under its knob; the cloth is about two thirds as wide as the pole's free length, at most a third of a room. Every flag blows to the right, on both sides of a building, and never mirrors.
- **Two banners hang** (`cloth` in `flags.json`): `hanging`, 2 : 3, for a short rod or a low wall; `long`, 2 : 7, for a tall wall, the Gate first. On the long one the things of a pattern keep their size and there are more of them; the emblem is as big as on the short one.
- **Hanging:** `at` goes on the rod; the cloth is a little narrower than the rod.
- **Let flags near each other start at different frames**, so that they do not move as one. 8 frames a second.
- In front and behind: a flag goes with the roof or the wall that carries it.

## Where it is, and where it goes

| Place | State |
|---|---|
| The fort built from pieces ([page](https://claude.ai/artifact/S44wmXKRXAMP7t8VieGJ6z), E-0674): a pole in the yard, tier 1's roofs, tier 1's walls | on it now; places in E-0674 `raw/kit/flags.json`, drawn by `flags()` in `page4.html` |
| The fort, tiers 2 to 6 | with each tier's bare poles; tiers 2 and 3 still have painted flags |
| The Gate, tiers 1 to 4, usual and winter (points 3908, 3926) | bare rods and ropes, no flag of their own; **the long banner** hangs there (point 3909); places in `v6/fort/rooms/flags.json` (the cloth's upper edge, sheared on a slanted rod, and the wind there). Tier 4 has two rods painted in since point 3926 |
| The Guild Hall, tiers 2 and 3 (point 3926) | the player's flag in place of the painted company banners: tier 2 two long ones and a `flying` one over the fireplace, tier 3 four long ones. `flags.json` gives each its format and height; the underground versions have shields and a tapestry, no flags |
| The middle of the building tree (E-0685) | its own drawn banner, blank, dyed by the game (pt 4373); no pole |
| New company screen: choosing the flag | designed ([new-company.md](new-company.md)); the picker is modelled on the flag page |

## The older test flag

Only for places that still use it (E-0674, E-0686); the real flag replaces it. A cream winged boot on red with a cream stripe. The emblem is *Claude's* stand-in, not a proposal. It is lopsided on purpose, the toe to the right: a flag that is mirrored, upside down or stretched shows at once. It is not the blue flag with the white stag of the older concept pictures.

Files: `v6/flag/` (the assets repo; every folder has the link).

| File | What it is | Use it for |
|---|---|---|
| `test-flying.webp` | 12 frames of the flag waving, 4 across, 3 down, each 540 x 440 | a pole in the game |
| `test-hanging.webp` | 12 frames of the banner swaying, 4 across, 3 down, each 300 x 400 | a rod or a wall in the game |
| `test-on-pole.webp` | a still, the flag on a pole of its own | a mock or a page: a place with no pole |
| `test-flying-still.webp`, `test-hanging-still.webp` | one frame each | a mock with its own pole or rod |
| `test-flying-flat.webp`, `test-hanging-flat.webp` | the cloth lying flat, 480 x 320 and 240 x 360 | paper, seals, a maker's preview |
| `test-emblem.webp` | the emblem alone, cut out | a badge or a wax seal |
| `test.json` | frame sizes, and `at`: the point of the cloth's upper left corner in its frame | placing it by code |
