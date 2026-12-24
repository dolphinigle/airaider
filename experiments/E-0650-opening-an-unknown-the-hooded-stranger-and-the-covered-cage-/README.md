---
id: E-0650
title: "Opening an unknown: the hooded stranger and the covered cage, a playable mock"
date: 2026-12-24
status: running
type: lab
question: How is an unknown recruit or captive uncovered in v6, using only the splash and the sprite?
verdict:
decisions: [D-1103]
commit:
---

## Question

D-1103 point 2220: under a cover is the idea for v5's "ticket"; the reveal may only use art the game has (the splash, opaque, so framed; the sprite, cut out); the cover must not tell man from woman; opening comes before loot.

## Setup

- **The art that serves every unit,** drawn once: `compose.py` (the cloak worn, flying, fallen; the cage covered, open, its cloth flying; the fort's gatehouse and the prison's arrival hall, both empty). `covers.py` keys the magenta, splits the sheets and dyes the blue trim in the five rarity colours, so one drawing serves all.
- **The people** are real v6 art: the splashes, and the first sheets of folder 4's sprite run (`cut.py`, E-0646's cutter pointed at copies in `raw/sheets`). Recruits: a woman and a man each way (Meera, Bertold, Vashti, Silvan); captives Radek, Amara, Zugra. Names, lines and numbers are *Claude's* examples.
- `mock/` plays it (`index.html`): **A** on the spot (the person stands where the cover stood, the splash a small framed picture), **B** the big picture (the cloth sweeps over the screen and falls from the splash, large), **C** in a row (all uncovered in place, one at a time or all, the picked one in a band below). `mock/shot.cjs <out> <A|B|C>` shoots every state and lists overlaps.
- What shows before opening, from v5's shelf: the star and the promised skill. After: name, level, stars, skills, attributes, the line, rooms or pens free, the weeks they wait, Hire and Dismiss, Keep and Let go.

## Result

The mock runs in all states with no page errors. Page, updated in place by `pack.py` (one file): https://claude.ai/artifact/8feBghw9MPwehqiJnKHwwA (slug `3e152643-85ab-4a0f-a9ff-1620166c295d`, first version `1798085425-a4f2`).

- One blind Haiku read of the covers: man or woman 50/50, no people hinted at, nothing of the cage's inside shows.
- Haiku on the 30 states, fixed since: in C the labels ran into the lantern and the feet stood on barrels (row moved down, labels on a plate); in B the cage lay over the painting's frame; the captive's bubble pointed at the cage's corner. It also saw "two people" in Amara's cage: her five frames checked alone show one person each (a shield and feathers on her pack).

- Second and third looks: in C the outer ones still stood on props, so the row is tighter and the hall 1.3 times nearer; now all on open floor. Covered ones in a row show only stars and skill.

## Rounds 2 and 3: the concept, no interface

A and B liked, covers vary, thralls too (pt 2226); a cover per skill and per race in four star versions, a ticket with several leans wearing one at random (pt 2228).

- `compose2.py`, `jobs2.txt`: two sheets of first cover ideas and nine moments of A and B.
- `covers.json`: the list of all 31 covers, recruit and captive (*Claude's*), on the page's list tab.
- `compose3.py`, `jobs3.txt`: a pilot of four covers (Cooking, Magic, Wolfkin, Eastern human) in their four star versions, for recruits and captives, before the rest is drawn.
- `compose4.py`, `jobs4.txt` (round 4, pt 2231): captives as silhouettes, an alternative to the containers: free shadows with a rim of light, a shadow on the cage's lit cloth, a shape behind a lit cell's bars; the second also in four star versions and opening. `covers.json` has a silhouette for each lean.
- Haiku on round 2's eleven: nobody wrong, everyone adult; small slips (a fist over the cage post, the blanket ends above the floor).
- Point 2232: on the spot first, then the big picture right after; the playable mock now plays that one sequence (layout `D`; A, B and C stay in the code).
- Point 2233: two ideas for every cover; the list holds both for recruits, containers and silhouettes; `jobs3b.txt` draws the second recruit idea of the four samples.
- Haiku on the c3 and c4 pictures: every star set climbs clearly; the first Eastern human cover read as a woman in a bridal veil (redrawn as a monk's basket hat); three of the four containers' sets read as treasure or stores more than as holding a person; all silhouettes read as grown people, no man-or-woman cue, the cloth way (s2) reads best as a mysterious prisoner, the orc's tusks do not show in s1.
- Blind Haiku on the second ideas and the redrawn Eastern human: no face or hand shows, man or woman not told, all four sets climb. The sack, the scroll cocoon, the furs with a mask and the basket hat read as somebody hiding; the paper lantern reads as a mere lantern. For the rest of the list: a cover keeps a hood, hat or mask over a body shape, so it reads as a person; the ideas that are plain objects (drum, barrel, book stack, bell shrine, lantern) need that before drawing.
- Page version `1798087974-3f6d`. Waiting for the designer: containers or a silhouette way for captives, the recruit samples, the list.
- Round 5 (pt 2235, `compose5.py`, `jobs5.txt`): the costumed shadows and the containers are out. A captive's cover is plainly a cage, themed by the lean (the Melee one liked), never draped, a dark shape inside with its hands on the bars: arms only, or a whole dark figure; also in four star versions, and opening. `covers.json` now has two recruit ideas and two cages for each lean. A third way, half under a cloth, was drawn before the no-drape ruling and left off the page.
- Haiku on round 5: k2 (the whole dark figure) reads at once as a person held prisoner, hands right, no face, man or woman not told; k1's arms alone look cut off from any body; the star set climbs clearly, the first cage's hands are hard to see; the kitchen theme is the weakest of the four. `c5-k-opens` was not covered by its answer. Page version `1798089420-dd51`. Waiting for the designer: arms or figure, the list of cages.
- Round 6 (pt 2237, `compose6.py`): believable covers for recruits three ways (own gear, wagon, tent) and four believable cages with only arms. Haiku: all sixteen themes guessed right, nothing of a person but hands and forearms, nothing silly, no serious mistakes; the larder cage's fingers are too long; the tent read best as "a mysterious newcomer". Claude recommends the wagon (it pairs with the cage, every lean has one). Page version `1798089774-57ac`. The list (`covers.json`) still holds the earlier ideas, to be rewritten after the pick.
- Rounds 7 and 8 (`compose7.py`, `compose8.py`): recruits hidden in their own real gear (eight leans, Melee in four star versions, the opening), after the gear props, wagons and tents of round 6 were called terrible; captives covered the same way but tied (four leans, the opening), beside round 6's cages.
- Haiku on rounds 7 and 8: every lean guessed right, no face or skin shows, the star set climbs clearly, every captive plainly a prisoner, the flying pieces empty. For the full set: broad bulk leans to a man (fighter, smith) and the warrior's moulded iron face reads as a man's, so a medium build and smooth masks; the dragonkin knight is busy (horns, tail and smoke together). The captive's reveal was redrawn (Radek read too young, something at his mouth). Page version `1798096943-c2ea`.
- Round 9 (`compose9.py`): the same idea as vague as the first cloak: one plain garment to the ground, one sign of the lean, one trim; eight leans, Melee's four star versions, four captives tied with one rope.
- Haiku on round 9: as vague as the cloak, nobody told as man or woman, the star set climbs by cloth, metal and trim alone. Redrawn once: the cook had a chef's hat, the mage a curled wizard's hat, the smith read as a knight; now a plain hood each with a pan on the back, one violet spark, a hammer on the floor. For the full set: a visible strap for a slung thing, and the tied rope's end fixed to a ring.
- Round 10 (`compose10.py`): the knight alone in six steps from very vague to full, four ways (the cloak opens, no cloak, from the back, sitting), and one large back view. The designer set the level from it (pt 2245): a cloak over all, head included, the greaves showing, the helmet's shape showing a little.
- Round 11 (`compose11.py`): that level; the knight in six poses and eight leans sitting, the lean told by the feet and the shape under the hood. First try: the helm did not show at all, the cook's and mage's robes read as a woman's, the smith's and eastern warrior's helmets were bare; redrawn (`*-try1.png` kept).
- Haiku on the redraw: the helm clear but covered in five of the knight's six poses (the back view shows no shape), every lean guessed but the dragonkin (its horns curl like a ram's) and the northerner (nothing under the hood); the reclining knight's stretched leg is the weakest drawing. For the full set: straight swept horns, a fur cap's edge.
- Round 12 (`compose12.py`, prompts straight from the rewritten `covers.json`: feet, the shape under the hood, two poses with two seats for all 31): eight leans in both poses. Haiku: no skin or human face, nothing broken; the plate knights lean to a man, the second doctor pose lost its beak, the cook reads as a masked traveller, the dragonkin's horns are awkward.
- Round 13 (`compose13.py`, `covers2.py`, `mock/reveal.js`, tab "The reveal"): the designer's worry that sitting makes the reveal odd, in motion: from sitting straight, standing up first, leaping up out of the cloak, and standing all along; slow motion button. `mock/shot-reveal.cjs <out> <way>` shoots the frames.
- Haiku on the frames: standing up first reads most natural, leaping up most odd (she appears in mid-air); now the default. The sword stays where it was planted and tips over. Claude recommends standing up first; its cost is one more drawing per cover (the cloaked person standing).
- Round 14 (`compose14.py`, `covers3.py`, pt 2247): back to the first mock, the plain cloak and the draped cage, one little flair each: sword, felling axe, staff, pan on the back; chain and padlock, ship's hawser, paper seals, bowl and spoon at the rope. Since the greaves' sudden vanishing was the complaint, the flair is also drawn loose and flies off with the cloth. The mock's people carry the demo's skills (names and numbers still *Claude's*); captives have no cook. `covers.json` (legs and seats) is out of date and off the page.
- Round 15 (`compose15.py`, `covers3.py`, pt 2249): the cloaks and cloths vary (colour, cloth, cut, stance) beside the flair: four skills and four races, with their flying cloths and loose things. `covers.json` rewritten for all 31 (recruit's cloak and flair, captive's cloth and tie; *Claude's*, unreviewed). Haiku: clearly different, one family, nothing of the wearer shows; the wolfkin and northern pair both grey.
- The ten pull (`mock/ten.js`, `people.py`, `mock/shot10.cjs`, pt 2250): five in front, five behind, no strip; twenty real v6 people whose skill or race fits the cover. Two ways, *Claude's*: everybody uncovered on the spot, weakest first, 4 and 5 stars get the big picture for a moment, then click a person to choose, or hire all / dismiss the rest; or one by one, big picture and choice each time. `mock/index.html` now runs only packed (`pack.py`). The sitting reveal is off the page (code stays in `mock/reveal.js`).
- Fixed after Haiku's look: a v6 splash file is the splash on the left and the faces on a magenta panel on the right; cut it at the panel edge (the `keyed/` copy's clear columns, x about 905-937), never from the middle. Firmer ground shadows for the back row; Sigrun's look changed (the first read young).
- The ten at the first mock's size (pt 2254): recruits 540 in front (the first mock's), 500 behind; cages 540 and 497 (the first mock had 625; bigger ones hid the chins behind), neighbours overlapping; who is being uncovered comes to the front. `mock/hit.cjs <page>`: every person takes their own clicks.
- Round 16 (`compose16.py`, `covers4.py`, pt 2259): one build under every cloak, and each cloak its trade's own garment (leather for the fighter, a patched tent cloth for survival, checked wool for the woodcutter, a buttoned waxed coat for the doctor...); the wolfkin's hood has wolf ears, the dragonkin's cloak runs out into a tail. `covers.json` cloaks rewritten for all 31 (*Claude's*); the captives' cloths are still round 15's. Lessons: name the reference as "exactly this body" and the builds match (waists within a few percent, measured); a redraw with the old try attached copies its fault (the rope tail came twice), so draw a failed one alone and fresh; `mock/fit.json` scales by the body, ears and tail on top.
