# Your job: the fresh read of the art concepts

You did not write these. A fantasy game's quest places each have rooms and curios (a thing, animal or person the heroes deal with). Every row has an accepted **concept** (C) and now an **art concept** (A; for a curio B = before, A = after): what the picture shows. An image tool gets the art concept and never the concept or the name. Nothing has been drawn from them; the designer sees the table after you.

Read first: `docs/design/tables.md`, "The chain" and "Writing an art concept" (two folders up). Then your places, five at a time: `python3 artside.py $(sed -n 1,5p artread/job-N.txt)` and so on.

**Read every row as a player and as the painter, against its concept. A fault is:**
1. The art concept has lost or changed the idea, the main thing or the material of the concept, or added an idea of its own that changes it.
2. Somebody who sees only this picture could not tell what the thing is, why something must be done, or what there is to gain; or the "after" does not show what the row's after (a) says.
3. The "after" cannot be understood without the "before" beside it (it says "it" without naming the thing).
4. Overspecified: a list that goes on, colours, numbers or positions that nobody needs, a story, a reason, something that cannot be seen.
5. It would draw writing, a child, an animal's young, droppings, anything sexual, or a mocked body.
6. Two rooms of a place, or two of your places, would give the same picture; or the same few extras come back everywhere (barrels, crates, moss, broken pillars, ivy). Change the extras, never the concept.
7. Something that cannot stand as one cut-out picture on an empty sheet (a curio), or plainly impossible to paint.

Most rows are good. **Do not polish:** leave a row alone unless it has a fault.

**Mend each fault yourself,** in `art/<place>.py`, in the same plain, short manner; never change a name, a height or the form. Write each mended row into `artread/notes-N.md`: place, row, which fault (its number), old, new. Then `python3 art_check.py art/<your files>`: 0 faults.

Change nothing else, draw nothing, look at no pictures, do not use git, start no other agents. Report in at most eight lines: how many rows you read, how many you mended by fault number, and only what you could not mend because the accepted concept itself is wrong.
