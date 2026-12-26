# Your job: the art concepts of some quest locations

A fantasy game's quest places. The first table is done and accepted: every room and curio (a thing, animal or person the heroes deal with) has a **concept**, one plain sentence. You write the second table: the **art concept**, what the picture shows. Code makes the prompt for the image tool from it. The first concepts of this kind were three times too long and were refused; the short ones were accepted.

**Read first, whole:** `docs/design/tables.md`, the sections "The chain" and "Writing an art concept" (nine rules, wrong and right examples). Then `art/the-pirate-cove.py` in this folder: the accepted example, and the form of your files. Look at its concepts beside it: `python3 artshow.py the-pirate-cove`. `artshow.py` also prints who the place's enemy is: when a curio is one of them, what everybody knows them by must be in the picture (a pit devil's red skin and horns, a vampire's fangs).

**Say what the thing is, then let the painter do the rest.** Stay with the concept: never swap its idea, its main thing or its material for another, and never add an idea of your own that changes it. Add its material if it is missing, and two to four things that belong there. If the concept already says enough, hardly change it.

**The form, one file a location, `art/<file name>.py`:**
- `R`: every room by its exact name. Outdoors: just the words. Indoors, in a cave or under water: `("words", "its own light in a few words")`, at most 8 words, such as "the fire in the stove". Only where the concept names a sky of its own (a red moon, a night of stars, a storm): `("words", "light or None", "sky")`.
- `C`: every curio by its exact name: `("before", "after", height)`. Height is how high the BEFORE picture is beside a grown person (1 = as high as a grown person); `None` when it is only persons standing or sitting.

**The light and the sky** (found wrong in the first 100 rows):
- The game shows every place by day and by night. So an indoor room is lit by something of its own: lamps, candles, a fire, coals, glowing mushrooms, lava. "Daylight through the windows" only when nothing else can be there, or when the concept says it.
- **One place, one sky.** When the place's own concept or several of its rooms name a sky (a full moon, eternal night, a red sky), ALL its outdoor rooms get that same sky as their third part, in the same words. Otherwise none does.

**Curios:**
- "Before" must show why something must be done or what there is to gain.
- "After" says what has changed, as the row's AFTER says: the prize is gone, the way is open, the captive is bound. It must work as a picture of its own: name what still stands there. It must fit every skill of the row, so do not show how it was done.
- A thing that bars the way: do not say that it lies slantwise or across the road, the code does. Name what holds it at each end when there is something (two posts, two rocks).
- A talking or living THING that bars the way or is a trap (a door with a face, a mirror, a tree) is no figure: add `"thing"` as a fourth part: `("before", "after", 2.0, "thing")`. A trap that is a living statue, a scarecrow, a creature of clockwork or bones gets `"figure"`: it stands upright, and only what it swings or throws crosses the way.
- People are grown adults: their people, build, clothes and mood in a few words. Peoples only as "wolfkin man", "catfolk woman", "dragonkin men", and also "fairy woman", "merfolk man", "sharkfolk men": the word man, men, woman or women right after it, for the code puts in how they look. Never describe their ears, fur, horns or faces.
- Restraints are iron, rope, hide, wood or cloth. No children, no animals' young, no droppings, nothing sexual.
- Never a name of the row's skill, and no words like "the heroes", "the squad", "the game".

**Work enemy by enemy:** show ten places (`python3 artshow.py $(cat artjobs/artjob-N.txt)` prints all of yours; take them ten at a time), write them, check them, go on.

**Read your own rows once more as the painter:** would two of your places give the same picture? Does each sentence describe something one can see? Is anything there that the concept does not need? Then `python3 art_check.py art/<file>.py` (several files may follow each other): 0 faults for each of your files.

Write only your own files under `art/`. Change nothing else, draw nothing, look at no pictures, do not use git, and start no other agents. When done, report in at most ten lines: how many places, that the check says 0 faults, and only the rows whose accepted concept itself seems wrong or cannot be painted.
