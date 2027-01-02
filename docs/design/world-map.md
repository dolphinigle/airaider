# The world map: the core document

**This is the game's core map** (D-1103 point 3208, 2026-12-28, the designer: "LGTM this will do. save and record."; "this will serve as the game core map."). One painted picture of the whole world, and one data file that says what lies where. Every screen that shows the world uses these two. The older pages `world-map.artifact.html` and `world-map-grid.artifact.html` are v5's map.

![The world map](../img/concept-art/world/world-map.jpg)

| What | Where |
|---|---|
| The picture, full size (4000 × 2250) | `docs/img/concept-art/world/world-map-full.webp`; the lossless master is `raw/pics/world-6.png` in [E-0704](../../experiments/E-0704-the-world-map-for-v6-the-lands-planned-from-the-360-places-p/README.md): keep it when cleaning up |
| The data: 9 kingdoms, 45 lands, 360 places | [world-map.json](world-map.json), on a grid of 1600 × 900 over the picture |
| To look at and press | [The world map](https://claude.ai/artifact/MTDD6yczSxXmrzQC2Q7on5), first tab |
| How it was made, and how to change it | E-0704 README |

## What is on it

- **Nine kingdoms, one a faction.** Each has its name, colour, outline and the middle for its name.
- **The border is the river**, or the mountains, the coast, or the Great Wall (points 3178, 3181). A kingdom has nothing on the other bank.
- **45 lands**, each with one biome and what that gives a fort (Pasture +10%, Farm −10%). 12 of them are **great cities, where no fort can stand** (point 3180). The Wasteland (Mine +10%, Farm −10%) is the dead land: battlefields and old ruins (points 3181, 3213).
- **360 places.** 225 are drawn landmarks, 135 are ordinary ground that suits them. 12 of the landmarks lie at sea and belong to no land, but to a kingdom.
- **Every place has a point and its own ground** (points 3199, 3202). The point is where the quest menu's line from the fort ends; a fort's own point is that of the place it stands at. The ground is one piece and follows what is painted, in the cities along walls and streets.

## Rules

- **Nothing moves on it, no effects:** it is a drawing on paper (point 3822).
- **The picture carries no text** (point 2804). Names, borders, the fort and the quests are drawn over it by the game, from the data.
- **The style is the sprite style** (point 3138), not a woodcut.
- **The elves' city has no wall;** its houses are woven into the trees (point 3168).
- **A small thing in the picture is mended in place:** `patches.json` and `patch.py` (free on Codex), then compare every landmark's box before and after: a repair once painted over two of them.
- **Never edit `world-map.json` by hand:** change `spots.txt` (where an ordinary place stands), `ground.txt` (a traced outline) or `coast.txt` in E-0704, run `places.py`, `demo.py`, `cutcheck.py`, `pieces.py`, then `final.py`.

## Left as it is

Accepted with these: the prison island's tower stands before a bit of the round sea fort; no courthouse is painted in the slavers' city, "the black courthouse" is its dark south gatehouse; no cave is painted for the smugglers' caves, they have a stretch of white cliff (*Claude's* choice).

## Next

**The map screen** ([E-0708](../../experiments/E-0708-the-map-screen-for-v6-the-world-map-in-the-bestiary-to-look-/README.md)): only to look around, no quests on it, opened by the Zoo (points 3215, 3224); it is one chapter of the book of collections, accepted (point 3251): [concept-art.md](concept-art.md) "The journal with the map and all collections". **The page where a new company picks its spot is done** (point 3216): v6 puts this map into the accepted `screens/start-5-home.jpg` ([new-company.md](new-company.md), "Home"), nothing to mock again.
