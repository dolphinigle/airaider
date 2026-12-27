---
id: E-0705
title: "the shapeshifter mercs again: whole body or partial, the beast in the attack"
date: 2026-12-27
status: done
type: lab
question: How are the 48 Beast form mercs drawn so that the splash shows both forms and the attack is the beast?
verdict: "Four kinds of change; the change itself drawn as a roaring moment with tearing clothes; the beast always in the wind-up and attack, and in one or two calm pictures. All 73 accepted."
decisions: [D-0586, D-1103]
commit:
---

## Question

The designer, on the page of all 48: "sprites are almost all wrong", "most of the splashes are bad too", "the majority of their concepts are correct, just images" (D-1103 point 3140).

## Setup

- `concept.json`: the two groups (12 partial, the rest entire body: Claude's pick), the concept of each splash and its poses. `prompts/`: the prompts. `art-table.json`: the pilot, for `tools/art-gate.mjs`. `draw.sh ID`: one picture on the Codex subscription.
- **Entire body:** the merc in front, the beast behind him, a real animal that wears one thing of his. Sprites: the wind-up is him TRANSFORMING, the attack is the whole beast; every other picture is the merc.
- **Partial:** one figure, mid-change or with the parts changed; in the sprites the parts grow in the wind-up and are there in the attack.
- **Why the old sheets failed:** their prompt says that face, size and clothes stay the same in every picture; that line needs an exception for wind-up and attack.
- Page: https://claude.ai/artifact/FvhBcrqdSbAvabqbLMxJnE, built by `/mnt/work/airaider/airaider-splash/pages/shapeshifters/build.py`.

## Result

- Two pilot splashes drawn 2026-12-27, waiting for the designer: the Nordic beekeeper (bear behind him) and the Nordic lord (his stag in the mirror; moved from the frozen lake to a dressing chamber). Haiku: both forms plain in both, nothing broken; the bear is partly cut off at the right edge.
- Combat thralls get styles too (point 3142): `sortct.py` and `cthrall-style.json` are the rough sort of the 362 there are (its input `cthrall.json` = the combat thrall rows of E-0564).

- **The beast is a real animal** (the designer on the first two: "pls note the bear is ana ctual bear, right now its almost a bear anthro on the splash same with the nordic guy"). Both drawn again: a bear on all fours with only the claw necklace, a stag on four legs with the cloak over its back; the first two in `raw/pics/was/`. Haiku: real animals both. Claude uses this for the whole entire-body group.

- **The two sheets** (2026-12-27; the designer: "yes excellent! only change i ask is make his resting into a bear too. the lord one is perfect"; the resting picture alone was drawn again as an edit of the sheet and set in by code, the other 13 untouched): prompts `sheet-northerner-man-1` and `-3` = the E-0646 texts with new angry / celebrate, wind-up and attack lines, "In pictures 1 to 12 he is fully human", and "the bear behind him is his other form: take its look for pictures 13 and 14 only". Input: the left 75% of the new splash. Haiku: half man half beast in the wind-up, a real bear and a real stag in the attack, much bigger than the man, human everywhere else, nothing cut off.
- The combat thralls' table is being written by a subagent in its own checkout, without the 24 Beast form thralls.

- **The table of all 48** (the designer: "start with a table denoting how many are full body change, how many partial, how many becomes anthro, and put in a table with their animals and their current splahses"): `groups.py` (animals, what changes) and `concept.json` (groups): men 7 real animals, 7 feral anthros, 7 anthros, 3 partial (the designer's numbers); women 14, 5, 0, 5 (point 3145); two rows become dragons (`rows changed` in concept.json; E-0564 is not changed yet). Claude's proposal, waiting for the designer. No splash is drawn before that ("dont start those splashes").

- **The 29 splashes** (point 3145): `splashes.py` holds the art concepts and joins them with the old prompts (`art-concepts.json`, `prompts/`), without the old genital wording for the men's bulge; `lookat.py ID..` is Haiku's look (`raw/look/`).
- **The 24 shapeshifter thralls:** concepts in `thralls.py` -> `thralls.json` (people, body, character, animal, type, clothes, restraint, splash). Approved and being drawn: art concepts and prompts in `thrall_splashes.py`. **The wind-up of 8 of the 24 (`breaksChains`): mid-transformation, breaking the chains; the others only change** (point 3145: "basically like Abomination from darkest dungeon"); the attack is the finished beast.

- **All 53 splashes drawn and looked at by Haiku** (2026-12-27, 23:25): nothing broken; the ferals and the dragon drawn twice (first half-changed and calm, then roaring and tearing; the first ones in `raw/pics/was/`). Accepted: "yup all good."
- **Sprite sheets:** `sheets.py` (lines and prompts), `sheetlook.py` (Haiku). Six demo sheets first: "demo the sprite sheets first". Accepted ("yup excellent"). The other 65: lines in `sheet_mercs.txt` and `sheet_thralls.txt` (the fourth field: the extra pictures in beast form); inputs `raw/in/<id>-all.png`; to do list `raw/todo.txt`.

## Next

Nothing: all 73 splashes and sheets are accepted ("yup all good.", "all amazing. good job", 2026-12-28). `rows.py` put them into the unit table (E-0564: names, `form`, `animal`, `transform`; thralls in `rows/thrall-melee-natural-or-beast.json`); `place.py` put the splashes into `/mnt/work/airaider/airaider-splash-v6` (the 31 old ones in its `replaced/E-0705/`); the sheets are in `airaider-splash/pages/pose10/out/` (old ones in `replaced-E-0705/`). The sprites have big heads by style, so do not ask Haiku whether an animal is a cub: it says yes to most.
