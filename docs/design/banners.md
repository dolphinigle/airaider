# Banners: the big moving titles, how they look and how to make another

Read this before making any banner: a quest's title, or a new use such as "a building is finished". All the quest's banners (39 titles) are accepted (D-1103 points 4342, 4352, 4357, 4423, 4454, 4472). The designer asked for this page so that the same way of working serves other things (point 4473). What is not the designer's word is marked *Claude's*.

## What a banner is

One moment of the game said in a few words, large, over the running scene, for about three seconds. Three layers:

1. **The figures:** colour woodcuts cut out of paper, standing free behind the words. The scene shows between them.
2. **The plate:** what the words stand on. Its shape, material and colour belong to this one title.
3. **The words:** live text in Grenze (4465), never painted into the picture (2804).

## The principles

1. **Colour woodcut, as the game's paper interface.** Painted cloth was tried and "really conflicts with our style of the gmae" (4342).
2. **Cut-outs, no full sheet of paper behind them** (4342: "we dont want FULL paper behidn it").
3. **Every title has a plate of its own,** known at a glance: a tomb slab with skulls for a crypt, a jousting banner for Combat Start, cream cloth with a red border for Quest Complete. One plain strip for all was "always the same boring brown shaped thing" (4448); "take liberties".
4. **The words never touch the ornament.** The one fault the designer found in the plates was text that "clips the banner" (4454). The ornament sits at the two ends; the middle is calm, in one even tone; the words are fitted into the measured calm part by width and by height, the longest name too.
5. **Everything moves, and the movement tells the moment** (4342: "make sure all are animated"): knights joust behind the words, bats fly out of the cave. One clear movement is enough for a quiet title.
6. **A blow shakes the figures only,** never the screen or the words (4342: "shaking the IMAGE only").
7. **It ends simply:** the movement comes to its point, then everything fades together as one (4342).
8. **A sound of the thing itself:** hooves and a clash, leaves, a bell. The trumpet was refused for Combat Start (4342).
9. **What is seen often varies.** Quest Complete draws its partying people by lot from 36, and people who were there are among them; each place has two treasures of its own (4342, 4451).
10. **The game goes on under it:** no pause, no darkening (4337, for Combat Start and the moves).
11. **Drawn by an artist, never by code** (4340): plate, figures and small things alike.

**Refused, so don't try again:** painted cloth in the style of a painting, a full sheet of paper, a laurel as the main figure, a smiling sun, a man with a trumpet, the same strip for everything.

## Measures (*Claude's*, as built and accepted)

| What | Measure, on a page 1600 wide |
|---|---|
| Plate | 820 to 960 wide, at most 235 high; about five times as wide as high when drawn |
| Calm middle | three quarters of the width, at least three quarters of the height |
| Room for words | 76 high for one line, 104 with a second line (icon and text) |
| Place | upper third; no plate hangs lower than the heads of the people on the stage |
| Time | plate opens from its middle at once; most fade from 2.85 s and are gone at 3.4 s; Combat Start is short, 1.95 s; the two that end a quest stay |
| Figures | 10 to 15 steps a second, like paper on a stick |
| Words | dark on a light plate, cream on a dark one; the ink is kept with each plate |

## Making a new one

1. **Write one row:** the words, the moment, the plate (shape, material, what sits at its ends), the figures, what moves, the sound. Show the rows first if there are several.
2. **Draw the plate** on Codex. The prompt is ready: E-0800 `plates.py`, `HEAD` + your description + `TAIL`; attach an accepted plate for the style. Choose a background colour the plate does not have (green, magenta or blue).
3. **Draw the figures** as one sheet of separate pieces: E-0791 `FIVE.md`, "How".
4. **Cut and measure:** `calm.py` finds the calm middle, `rows.py` gives width, ink and room for the words.
5. **Haiku looks** at stills with the longest words in place: does any word touch the ornament, is every figure whole?
6. **One first, moving and with its sound, to the designer;** the others after the yes.
7. **Into the game as data:** a row in `v6/quest-ui/titles.json` and one in `plates.json` (assets; picture, width, ink, calm part), no new code. The row's form: `v6/apps/game/Playback/Titles/TitleRow.cs`.

Records: [E-0791](../../experiments/E-0791-the-quest-s-big-banners-as-one-set-combat-start-the-boss-que/README.md) (figures, movement), [E-0793](../../experiments/E-0793-the-place-s-name-opens-a-quest-one-woodcut-banner-a-kind-of-/README.md) (places, sounds), [E-0800](../../experiments/E-0800-a-plate-of-its-own-for-each-quest-title-in-place-of-the-one-/README.md) (plates). All plates on one page: https://claude.ai/artifact/FzQT3r3JfzDc6iMEkmnA4d

## Other uses (ideas, nothing decided)

The designer named "building built notification etc" (4473). *Claude's advice:*

- **A banner is for a moment worth stopping for.** A building finished, a new tier, a great goal, a wedding. What comes several times a week gets a small version or a plain note, or the banners lose their weight.
- **The plate follows the thing:** for a building, its own material and tools (the smithy: an iron plate with hammer and tongs); builders as the figures, hammering the last nail.
- **Several at once** become one banner with a list, never a row of banners to wait for.
- **Outside quests** the titles' player lives in `Playback/Titles`: folder 1 decides where it moves when a second screen needs it.
