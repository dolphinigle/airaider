---
id: E-0701
title: "The goals' screens for v6: the active goals on the fort, a card that opens by itself, the menu, a finished path"
date: 2026-12-27
status: done
type: lab
question: How do the active goals, a card that opens by itself, the menu and a finished path look, so that they teach gently?
verdict: works: four painted screens, a drawing for each of 51 goals and a star for the points, accepted as final concept art (pt 3090)
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The goals' design is accepted ([goals.md](../../docs/design/goals.md)). Four screens are approved to draw (point 3059); point 3063: they are a tutorial, so they must explain gently.

## Setup

A clickable mock, 1920 x 1080: `mock/play/` (`game.js`, `style.css`, `index.html`), pictures and data by `python3 mock/assets.py` (icons E-0670, cards and faces from folder 4's E-0687, steps from E-0696 `paths.py`), the short step texts by `python3 mock/short.py` (after assets.py), one page by `python3 mock/pack.py`. `node look.mjs` (through the heavy lock) takes the pictures and lists what overlaps or sticks out; with no names it also opens all 51 paths and plays the first quest through. Page: https://claude.ai/artifact/5d5bYCfiw9egtYtvByG2Fv (slug `256e2994-c539-4cdd-8973-9126cd3ba05d`, the live version: `get_artifact`).

**From Conan Exiles** (players on Funcom's forum; its wiki refused to load): they praise that it guides new players, and complain of steps that never say why they matter, of repeated steps and of steps that do not count. So the reason stands under the step that is next.

## Result

**Round 1 (answered, point 3069).** *All Claude's:*

- **Every subject is explained in pictures first,** a row like "bread + Mess Hall → Morale → higher levels", then one or two sentences. On the card and in the menu.
- **The fort:** one goal is open with its steps and the reason of the next one, the others are one line. Three looks: A see-through like the goods, B small papers, C only seals. "Show me" lights the place.
- **A card that opens by itself** says why now, with the person or the good it is about.
- **The menu:** 15 subjects, a tree, the picked path. Seal = done, icon = open, padlock = not yet, gold edge = hard.
- **A finished path:** A a sheet, B in the corner; both list what opens, each with a word on what it is.
- **Three explanations added** to "The first quest" in `game.js`, as its steps 1, 3 and 4 had none. Not in `paths.py` until the designer agrees.

The planks, the two people, the week and what is done are examples. The woodcuts are accepted ones standing in.

**Round 2 (answered, point 3074; points 3069, 3070).** *All Claude's where the points do not say it:*

- **The fort:** no panel. A one step, white with a black outline; B with the goal's name; C a line for each goal; D only half see-through seals; E seals with the words of one; F seals in a row over the words.
- **One card** for every path, the same by itself, from the fort and from the menu: no text of its own. Points are the icon and the number.
- **A green button on every step** leads to the right place. `mock/play/go.js` says where all 169 lead; the mock shows our accepted screens (`dest.mjs` made the Build shelves).
- **A finished path** is a popup with a garland, celebrating people and falling paper (drawn on Codex, `prompts/celebrate.txt`).
- **Four menus:** A all on one page, B a book, C a wall of pictures, D flags and a road. 15 new woodcuts, one a subject (`prompts/subjects2.txt`; the first try had people who read young).
- **The steps' main text** went from 970 to 699 words (`mock/short.py`); the descriptions are the accepted ones. It goes into E-0696 `paths.py` only when the designer agrees. The three explanations added in round 1 are short ones here.

**Round 3 (answered, point 3077; point 3074).** *All Claude's where the point does not say it:*

- **The fort:** A the words on a dark see-through band; B solid seals; C a row of seals over the words.
- **Explanations** from 1,562 words to 346 (`mock/short.py`, TIP and FAM): only what a player cannot guess or would lose something by. A subject is explained once, on its first card, with its row of pictures.
- **The menu** shows only the open cards, whole, scrolling; finished and not yet open ones are not there. A your list at the side, B two tabs, C your list on top. The small flag puts a card on the list.
- **The points icon:** nine to pick from (`prompts/points.txt`, Codex), on the page's fifth tab. The old one, a jointed wooden figure, is out.

**Round 4 (answered, point 3082; point 3077).**

- **The fort:** a row of solid seals, under it the step to do now, white with a soft black glow on the letters only. The mouse on a seal makes that goal the active one and shows all its steps; when it leaves, the step to do now stays.
- **Every card has a description** (`mock/short.py`, DESC; the designer's own for Morale, Healing wounds and The first quest, the rest Claude's). A step has a text only where it leaves open what to do (TIP, 8 steps). "Hygiene room" is written as the Wash House, its v6 name.
- **The menu, "Goals":** your list at the side, the other open cards beside it, scrolling.
- **The points icon is the laurel.** Experience already has a green laurel (E-0670): one of the two has to change, asked.

**Round 5, waiting for the designer (point 3082): the texts.** The fort is accepted. All 169 steps rewritten in `mock/short.py` so that each makes sense alone, and the descriptions in the style of the designer's efficiency line. A cold reader (Opus, knowing nothing of the game) read the steps shuffled, without their cards: 9 lines unclear, 11 descriptions weak; mended, except "The big weekly adventure", the designer's own. No rung numbers: rungs 21 to 25 are "Legends Tier 1" to "5" (`standings` in params.ts). A tab "All 51 cards" shows every text.

**Round 6 (accepted, point 3088; point 3085): their texts, card by card.** 36 of 51 cards still have a description. Two new steps (171 in all), also in `paths.py` and goals.md. *Claude's:* the texts of "A name for yourself" and "Loved by all nine" went too, for the same reason; "Assign a worker to…" everywhere for "Put somebody to work in…"; "the Items menu" for the inventory menu, as v6 calls it.

**Round 7 (accepted, point 3090; point 3088): the paintings.** In `docs/img/concept-art/screens/goals-1..5-*.jpg` and `docs/img/concept-art/goals/`; notes for the implementor in [concept-art.md](../../docs/design/concept-art.md). The words are accepted and stand in E-0696 `paths.py`; `mock/short.py` only hands them to the mock.

- **Four screens painted whole** from the mock's plans (`plan.mjs` -> `raw/plan/`, `prompts/page-*.txt`, Codex, 1672 x 941, $0): `raw/pics/menu-final.png`, `fort-final.png`, `page-card.png`, `page-done2.png`. `merge.py` lays the fort's goals into the accepted fort, and one new drawing into the menu.
- **Every goal its own drawing:** the 15 subjects' for the first goal of each, 36 new (`goal-pictures.py`, sheets `goals-1` to `-3`; `goals-4`: e3, f5 again; `goals-5`: c2 again). The round seals on the fort keep the subject's icon (*Claude's*).
- **The points icon:** an eight-pointed star like on an old map, red middle (`prompts/star.txt`, top right), so it is not taken for the stars of rarity (*Claude's*). Experience keeps its laurel.
- Haiku read every card of the menu against the plan. Drawn again because somebody could be taken for young: the drummer, the captive of "The captive trade". The first fort painting had the wrong goal's words: my prompt and my plan disagreed.


## Three more goals (2026-12-31, v6-todo B58, D-1103 points 4099, 4103)

The goals Changing sides, One of us and Thrall recovery (E-0771). Same style words, `prompts/subjects2.txt`'s sheet attached as the style; concepts in `goal-pictures.py` `NEW`, cut by `goal-cut.py`, Codex, $0, three drawings:

| Sheet | | What Haiku said |
|---|---|---|
| `goals-6` | Changing sides alone | friendly, but the cell was a castle's gate |
| `goals-7` | all three in a row | still a gate; a cross on a shield; the thrall chained and brooding |
| **`goals-8`** | all three, taken | a cell with bars and straw, a handshake; four striped shields, a hand on the shoulder; the man at ease with his jug, no chain, cuffs on both wrists. The wheelbarrow is heaped, not half full |

`Introduction to thralls` keeps the picture of The first thrall, its file is now `t1-introduction-to-thralls.webp`. `goal-sheet.py` makes the sheet of all 54 and the star, and stops if a goal of `paths.py` has no drawing. Accepted (point 4114).

## Three more goals (2 January 2027, D-1103 point 4421)

`goals-10`, one drawing, taken: **A real fighter** (q10: a woman with a sword against a wolf, a cook beside her with a frying pan), **Battle items** (q9: a man throwing a bomb, flasks and scrolls on his belt), **Learning a skill** (e6: a teacher sets a pupil's elbow right at a straw dummy). Concepts in `goal-pictures.py` `NEW2`, cut by `goal-cut.py`. Haiku: all adults, nothing wrong or cut off.

**2 January 2027 (D-1103 points 4603 to 4616):** the moving "Goal complete" is accepted: https://claude.ai/artifact/D8mboqiH1ykc1DRbtwussz, source `airaider-data/goal-complete-page/`; its garland without the sun (`garland-bare`) and the sun alone (E-0804 `goal-sun`), the woodcut for the foot of the Goals page (`goals-foot`) are in the assets, `v6/goals/`. The woodcut of the new goal Production Tiles: `goal-i4`, cut by `goal-cut.py`.

**3 January 2027, five more goals:** `goals-13` (Goods for your needs, Morale workers, A better Gate) and `goals-14` (Avatar Romance, A Family of Your Own), one drawing each, reference `subjects2.png`; concepts in `goal-pictures.py` `NEW4`, cut by `goal-cut.py`. Haiku: nothing cut off or malformed; the cradle holds a wrapped baby, which was not asked for and fits the goal. In the game's folder; the designer has not seen them yet.
