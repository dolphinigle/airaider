# Flag art: the company's flag

How the company's flag is drawn, turned into cloth and put on things. Asked for in D-1103 points 2812, 2817 and 2822; what is left to build is [FT-143](../future-todo.md). The general rules are in [art.md](art.md).

**Status: a placeholder for testing.** The real flag is a background motif and an emblem, about 100 of each for the player to pick from (point 2902); the rules: [new-company.md](new-company.md). **Its style is settled (point 3615):** clean lines, flat colour, folds as light and shade, as in E-0728's first demo; four woodcut styles were turned down. All 100 patterns are made by code, the emblems are drawn six on a sheet: [E-0728](../../experiments/E-0728-the-company-flag-for-v6-patterns-and-emblems-to-pick-from-fi/README.md).

| Flying | Hanging |
|---|---|
| ![The test flag on a pole](../img/flag/test-on-pole.webp) | ![The test banner](../img/flag/test-hanging-still.webp) |

## The test flag

A cream winged boot on red with a cream stripe. The emblem is *Claude's* stand-in, not a proposal. It is lopsided on purpose, the toe to the right: a flag that is mirrored, upside down or stretched shows at once. It is not the blue flag with the white stag of the older concept pictures.

Files: `v6/flag/` (the assets repo; every folder has the link).

| File | What it is | Use it for |
|---|---|---|
| `test-flying.webp` | 12 frames of the flag waving, 4 across, 3 down, each 540 x 440 | a pole in the game |
| `test-hanging.webp` | 12 frames of the banner swaying, 4 across, 3 down, each 300 x 400 | a rod or a wall in the game |
| `test-on-pole.webp` | a still, the flag on a pole of its own | a mock or a page: a place with no pole |
| `test-flying-still.webp`, `test-hanging-still.webp` | one frame each | a mock with its own pole or rod |
| `test-flying-flat.webp`, `test-hanging-flat.webp` | the cloth lying flat, 480 x 320 and 240 x 360 | paper, seals, a maker's preview |
| `test-emblem.webp` | the emblem alone, cut out | a badge or a wax seal |
| `pole.webp` | a bare timber pole, 60 x 1500 | wherever a pole is missing |
| `test.json` | frame sizes, and `at`: the point of the cloth's upper left corner in its frame | placing it by code |

## How a flag is made

1. **Only the emblem is drawn**, alone on flat magenta: one simple bold shape in one pale colour with a few strong dark lines, made to be read from far away. The prompt is [E-0686](../../experiments/E-0686-the-company-flag-a-placeholder-test-flag-flying-and-hanging/README.md) `prompts/emblem.txt`.
2. **Code makes the cloth** from the emblem and two colours, the cloth and its stripe: `python3 flag.py <name> <emblem.png> <cloth> <stripe> <folder>`, about half a minute. So one emblem gives every form of the flag, and a new flag needs one picture.
3. The cloth has the sprite look: a dark outline, and its folds as hard-edged light and shade in three steps.

## Putting it on things

- **Never paint a flag, banner or crest into a picture** (points 2804, 2817). Draw a bare pole or a bare rod and write its place down; the game sets the flag there.
- **Flying:** tie `at` to the pole a little under its knob; the cloth is about two thirds as wide as the pole's free length, at most a third of a room. Every flag blows to the right, on both sides of a building, and never mirrors.
- **Hanging:** `at` goes on the rod; the cloth is a little narrower than the rod.
- **Let flags near each other start at different frames**, so that they do not move as one. 8 frames a second.
- In front and behind: a flag goes with the roof or the wall that carries it.

## Where it is, and where it goes

| Place | State |
|---|---|
| The fort built from pieces ([page](https://claude.ai/artifact/S44wmXKRXAMP7t8VieGJ6z), E-0674): a pole in the yard, tier 1's roofs, tier 1's walls | on it now; places in E-0674 `raw/kit/flags.json`, drawn by `flags()` in `page4.html` |
| The fort, tiers 2 to 6 | with each tier's bare poles; tiers 2 and 3 still have painted flags |
| The middle of the building tree (E-0685) | a plain red stand-in; `test-on-pole.webp` can take its place |
| New company screen: choosing the flag | to design ([new-company.md](new-company.md), FT-143) |
