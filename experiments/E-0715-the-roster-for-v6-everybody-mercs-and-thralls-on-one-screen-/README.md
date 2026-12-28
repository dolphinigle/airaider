---
id: E-0715
title: "The Roster for v6: everybody, mercs and thralls, on one screen (concept art)"
date: 2026-12-28
status: done
type: lab
question: What does the screen with everybody in the company, mercs and thralls, look like in v6?
verdict: "Accepted (D-1103 point 3314): rows with every fact in one column, the highlighted person with the whole splash at the right; one painting for the look, corrected by code, and a clickable mock for the rest"
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 3294): "do the roster screen, concept art it first" / "this is used for both merc and thralls i think, but not captive. captive is separate".

**What only this screen can do** (*Claude's*, from v5's `Roster.tsx`, points 1490, 1491): everybody at once and comparable. The fort's row of cards shows about 15 to 27 at a time with one number each, the unit picker answers one question (who for this?), the unit page shows one person. Here: who is best at a skill, who is unhappy, hurt or without work, who can level or waits on Morale or Terror.

It must hold 50 people (D-1271) without scrolling the screen.

## Method

As for the journal (E-0708): the artist designs the first pictures. `art.py` writes the attached boards (`raw/ref/`: four accepted screens for the feel, 32 mercs and 16 thralls with v6 faces, level, rarity, building; Hesk large; the skill icons; the same people as v5 sprites) and `prompts/*.txt`; `./draw.sh <a line of jobs.txt>` draws on the Codex subscription, 1672 x 941, $0. `page.py` builds the page.

## Result

**Round 1, three ideas** (*Claude's*): `cards-1` everybody as cards, the picked one large; `roll-1` the muster roll, a row a person; `yard-1` the company itself standing in the yard.

Page: https://claude.ai/artifact/6qdnmeSyxj86tiAszExeYQ (slug `2f4810fd-90f7-4cce-ba4e-796487cac059`). **Turned down, "all pretty bad"** (point 3298): a painting cannot carry the statistics. Haiku's look: all 48 people counted in A and C, B shows twelve rows a list and runs on; no wrong words. Weak: "no job" cannot be told in A and C; the small marks need clearer pictures in the mock; in C the bubbles cover heads in the rank behind, and two or three mercs wear little. Checked before drawing: one thrall's face read young (catkin-woman artistry), her look is changed in `art.py` for later pictures.

**Round 2 (point 3298): a working mock, three layouts, same page.** E-0663's forty mercs and eight thralls with v5's real attributes, skills, stars, traits, Morale; workplaces are made up. At the right, always, the highlighted person's card: the splash 572 x 763 with name, stars, level; under it attributes, skills with stars, traits in words, Morale, job, "Open" (the unit page); a press on the picture shows it whole; the up and down keys go on. At the left (*Claude's*):

- **A rows** (9 on the screen), **B skill table** (18; a column an attribute and a skill, level and stars in the cell on its rarity's colour, traits as icons), **C cards** (12).
- Sort by any skill, attribute, level or Morale; who lacks the skill goes last, pale. Traits: a list of all, one picked shows only who has it. The unit picker's filters.

Code `mock/play/`; `mock/pack.py` makes `raw/page/`, `mock/bundle.py` `raw/out/` for the artifact; `look.mjs` takes the pictures and says what sticks out: nothing, and none of the 48 cards overflows. Haiku: B is best for comparing and finding the best at a glance, C the prettiest and hardest to compare, A the weakest. **A was picked** (point 3299). Code: `mock/round2/`.

**Round 3 (point 3299): rows only.** A row: carved strip, face with the level in the cards' cream circle and a mark for hurt, on a quest or thrall; name, race and gender icons with a bar to the next level, workplace; five attributes; skills with stars, red at their cap; traits as icons, four across; Morale (Terror) and the relic. *Claude's:* the bar, Morale and the relic as the other key facts; the second strip of 26 sort icons is gone for the game's usual filters (mercs, thralls; no job, on a quest, hurt; the four fighting skills) and one sort button, which also sorts by workplace; "Traits, race" shows only who has one; the card has race and gender in words, traits as framed tags. Ten people fit; nothing sticks out (`look.mjs`). Relics are v6 pictures of the same stars, workplaces made up.

**Round 4 (point 3300).** The card at the right shows 11+3 (green up, brown down), the rows the sum; computed in `pack.py` by v5's rules (`skillSplit`, `attrTenths`): a skill's trained level + its attribute, INT and the relic; an attribute as born + traits, relic, injuries. The bar over the rows is now the accepted unit picker's own (E-0711 `.sl`): the same icons, order, sizes, sort button and menu; beside the sort one more button in its look, a funnel for traits and race (*Claude's*).

**Round 5 (point 3306): the painter tries.** `art2.py` writes the brief: the mock's facts, our interface concept in seven lines (ui-language.md principles 1, 12 to 14; woodcuts.md), eight of our screens, the splash, the faces and icons; `draw.sh` with a line of `jobs2.txt` (Codex, 1672 x 941, $0, 3 minutes; the tool takes five pictures at most). On the page the paintings are the first buttons, the mock beside them (`mock/play/paint.js`).
- **free-1**, the mock attached: prettier, and still the mock's table of boxes (the attached layout is copied); one skill missing (Dorot), some strips of the wrong kind, no hurt marks, the splash's boots under the name plate.
- **free-2**, the same facts in words only, no mock attached, eight people, and one strong idea asked for.

**Corrected (point 3313).** The designer's word came on the first painting: good, but for the traits (they began after the last skill, so at another place on each row) and the name plate over the splash.
- **Repainting loses as much as it mends:** free-1b put the traits in one column (x 929 to 934 on all ten rows) and dropped the card's attributes, skills and workplace; free-1c brought them back, squashed the splash and broke Thessa's row.
- **So `join.py` joins the good parts** -> `raw/pics/joined.png`: the rows of free-1b, the facts of free-1, the real splash whole at 3:4 with the mock's band (level, name, stars, race, gender, workplace), one row of stars a skill, the game's own two trait pictures, the strips' colours. *Claude's:* the workplace moved into the band; the carved strip beside the splash.
- free-2 (no mock attached) came out a grid of small numbers too, traits not aligned, two of Dorot's numbers swapped; left as it is.

**Accepted (point 3314).** Saved in `docs/img/concept-art/roster-guide/`, notes in [concept-art.md](../../docs/design/concept-art.md) "The Roster".
