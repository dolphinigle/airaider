---
id: E-0650
title: "Opening an unknown: the hooded stranger and the covered cage, a playable mock"
date: 2026-12-24
status: done
type: lab
question: How is an unknown recruit or captive uncovered in v6, using only the splash and the sprite?
verdict: "Accepted: everybody hidden under covers in the fort's foyer and uncovered together, a small plate below 4 stars and the big card for 4 and 5 (D-1103 points 2295, 2298, 2312); then one page with a full card and a list to compare in, where dismissing only marks until the week ends (point 2332); at most five at once, 4 and 5 star people talking beside their picture, an info card under each at the end (points 2356, 2362, 2365)."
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
- Round 17 (`compose17.py`, `covers5.py`, `measure.py`, pt 2264): the hoods were all one shape because the first cloak was the reference and the prompt fixed hood size and height. Drawn without any reference (style, body and headgear in words only), the heads differ (width at the head 0.24 to 0.45 of the height, measured) and the bodies stay sturdy (waist 0.40 to 0.52); three sheets still read as one style. The wolfkin: "ears push the hood up" gave sewn-on ears twice; alone, with the hood of another cloth (smooth wool over fur) and "like a blanket over two poles", one of two tries is a plain hood over hidden ears (`c17-wolf-x`). The cage cloths follow the trade too (cage reference kept, so all cages are one size). `covers.json`: headgear and cage cloth for all 31 (*Claude's*). A referenced set of the cloaks exists for comparison (`c17-a, b, c, dragonkin`).
- Round 18 (`compose18.py`, `covers6.py`, `rows.py`; the designer: "supplying the sample is better"): THE COVERS' CONCEPT: the first cloak and cage as the sample, a second pass with that sheet attached changing only the heads (`c17-a, b, c, dragonkin`), the wolfkin and a cook without a chef's hat drawn again (`c18-two`). Sheets of two or three come out a tenth broader than sheets of four: scale by the waist.
- The procedure (the designer): this session makes the concept art, then the UI of opening; the table of all covers, the variations, the star versions and the bulk drawing are written as instructions for another session when both are accepted. `covers.json` is a draft to start from, not a table.
- Round 19 (`compose19.py`, pts 2269, 2270): four heads came out squished because the prompt called their hoods low, flat or squat; redrawn with the sample's head as the measure ("the four crowns at one height as in the sample; hoods differ in stuff, seams and outline, never in the height of the head"): all four 809 px to the crown. The wolfkin is round 16's ear-shaped hood again (the designer). Next: a second way for a recruit to wait, beside the cloak.
- Round 20 (`compose20.py`, `rows20.py`, pt 2270): four ideas for a second way a recruit waits: behind a banner, behind a travelling umbrella, back turned under a huge pack, inside a whirl. Haiku's order for "somebody unknown has arrived": whirl, pack, banner (reads as flags on show), umbrella (a shop display). Waiting for the designer.
- Round 21 (`compose21.py`, `covers7.py`, pts 2274, 2275): **the twelve standing cloaks are accepted** (concept-art.md section 5). Recruits who sit, then jump up: the fighter on the floor against a planted greatsword, the mage on a pile of books, the cook on a crate, the wolfkin squatting on a stump; two sets, `n` only the cloak, `h` a slight hint at the feet (greave, shoe tips, clogs, wolf feet). In the mock four of the front five sit, a switch changes the set; at the click they crouch, spring up in the cloak, it bursts off in the air, they land celebrating and the seat fades. Haiku prefers `h` (the feet give weight). Waiting for the designer.
- Round 22 (`compose22.py`, `heads22.py`, `covers8.py`, pt 2277): round 21's sitters had faces about 1/1.5 of the standing ones' ("tiny, like a kid"), and high seats and a squat ("weird"). Redrawn with the standing self on the same sheet as the ruler: faces 0.8 to 1.0 of the standing, evened in the cut. Low seats, two natural poses each; first set (Haiku's better four): fighter on a chest, mage cross-legged, cook on a crate, wolfkin on a log. Back row 455 px against 540 in front, for depth. **Lesson:** a sitting figure drawn alone shrinks as a whole; put the standing one on the sheet and measure the face.
- Round 22, after it: no jump in the cloak; the cloak flies off where they sit and the uncovered sprite jumps with squash and stretch (`hop` in style.css). Pictures enlarge inside the page; links to the page's own files were blocked by the browser.
- Round 23 (`compose23.py`, `covers8.py`, `covers9.py`, pt 2281): the sitters wear cloaks of their own, two new ones per trade, with their own flying cloaks and loose things. Set a: fighter in brick-red wool and mail against the sword, mage in ash grey with moons and a locked book, cook in quilted mustard with pot and ladle, wolfkin in russet and black with feathers. Set b: fighter in green felt with helmet and shield, mage in moss-green velvet with a lantern (trade weaker), cook in checked cloth with onions (weaker), wolfkin in cream-white with a horn. The standing figure as ruler plus "quite other cloaks, nothing repeated" kept the size and changed the garment.
- Round 24 (`compose24.py`, `rows24.py`, pts 2285, 2286): proposals. Captives: bound to a post sitting, in an open cage, standing tied; beside the covered cage of round 17. Haiku: post best (reads as a person, trades told by the cloaks), cage clearest captivity but small and two look like crates, tied reads as a parcel. Relics have no leans, so by star only: crusted in earth, rock, crystal, amber (best); wrapped bundles; veiled on a pillar (reads as a hooded figure).
- Round 25 (`compose25.py`, pt 2287): the mercs' standing cover at its four star versions for Melee, Magic, Cooking, Wolfkin; the accepted one is the 3 star. Waiting for the designer.
- Round 26 (`compose26.py`, `compose27.py`, `compose28.py`, `covers10.py`, pt 2290): the captives' two variants: `open`, the cage only behind and around the cloaked captive; `short`, a cloth over the top of the cage and a black silhouette below it (`side`, the cloth slipped to one side, hid too much). Drawn again in taller cages (grey boxes in the reference mark each cage's size) so the uncovered captive stands inside; at a cage of 1.42 persons their heads match the standing mercs'. The mock opens both, and the relics (`relic.js`, `relics.py`) in their three proposals. The page's pictures moved to `art.js`.
- Round 27 (`compose29.py`, `covers11.py`, `cuffs.py`, pt 2292): the open-front cage dropped. Captives' two versions now: the half-draped cage, which bursts apart, and the tied-up cloak drawn again as a person (standing defiant, head bowed, sitting, crouching), whose bonds snap; nothing stays round the captive. A small iron cuff with broken links sits on one ankle: Haiku read the ankles from gridded enlargements (its marks are eye estimates, about 10 to 20 units off), code snaps them to the leg's outline. Five of ten were wrong; asked for distances Haiku only estimates, so each was drawn in six labelled places and Haiku picked the letter (`cuffs-fix.json`): good. The elf's robe hides both ankles, so he has none.
- Round 28 (`outline.py`, pt 2295): captives' two versions with the cuff, the merc tiers, and the relics wrapped or veiled accepted; the crust dropped. Everyone, covered or not, now has an outline in the rarity's colour beside the glow on the floor (CSS drop-shadows; the cages' is baked, outside only). Accepted pictures and rules moved to `docs/design/concept-art.md` section 5. Then five places of their own for the reveal (`compose31.py`).
- Round 29 (`compose32.py`, `scenes.py`, pt 2297): of the five places the designer took the castle hall, as the fort's own foyer in six tiers after the Gate's: one layout (front doors in the middle, two windows a side, floor from about 57%), drawn from the picked hall enlarged (`raw/refs/hall.png`) and, for tiers 1 to 4, the Hold's picture of that tier for the materials; tiers 5 and 6 from the entrance's ladder (E-0434: white and gold marble; dark green-black marble, silver, pale-blue lines).
- **The six foyers accepted (pt 2298).** The designer goes on with concept pictures of the reveal screen here; the mock is taken up by another session.

## Round 33: the reveal screen as finished pictures

Asked for in points 2284 and 2298: before any is opened, one opened, a 4 and a 5 star, the summary. Seven drafts at the third foyer, on the page's Pictures tab: `c33-before`, `-opened`, `-looked-at` (hire or dismiss), `-four`, `-five`, `-sum-stand` (summary A, they stand in the hall), `-sum-cards` (summary B, rarity cards with ticks). **Verdict (point 2310):** the hire-or-dismiss view and both summaries drop out; round 34 replaces the set.
- **How:** `frames33.cjs <out> <first|four|five|sum>` takes exact layouts from the packed mock (bars and plates laid on top), `compose33.py` writes the prompts, the layout goes in as the first picture and the farm screen as the style. People, places, words and numbers held.
- **Faults mended** (`compose33fix.py`, `patch33.py`: the picture redrawn with one small change, only that spot laid over the first): Vashti's outline green for blue in summary A. First drawings kept as `c33-*-first.png`.
- **Left:** in `before` and `opened` the first and third star rows of the back row are miscounted (should be 3 and 2); a redraw with only that change kept the fault, and the layout's rows laid in left seams, so mend it when the final is drawn; in summary A the front row's plates lie over their feet; small skill icons are approximate.

## Round 34: the mixed pull

Asked for in point 2310: every skill shown; below 4 stars a small plate (name, stars, skills), the card only for 4 and 5; recruits, captives and relics in one pull, opened together; the deciding elsewhere, behind "Go to ...". First as a mock (the page's mock tab, "Mixed"), then six drafts on the Pictures tab: `c34-before`, `-burst`, `-four` (a captive), `-relic`, `-five`, `-end`. **Verdict: accepted (point 2312)**, saved as `docs/img/concept-art/opening/reveal-1..6`.
- **The mock:** `mock/mix.js`. Five recruits, three captives (two caged, one tied), two relics (veiled, wrapped). All below 4 stars burst at once, then the 4 and 5 stars one by one with their card. The buttons open the accepted Dormitory and Prison screens as pictures.
- **Sizes:** most mercs have 3 or 4 starred skills (mercs.md), so a plate holds four icons of 42 px with a gold number, at 292 px spacing; back plates above the heads, front plates under the feet, so none covers a face or feet.
- **Drawn as round 33:** `frames34.cjs <out> <a|b|c>` (layouts and checks in three parts, about 25 s together), `compose34.py`, `drawall.sh jobs34.txt` (about 2 to 3 minutes for six).
- **Checked** (Haiku, on enlarged crops): names, stars, numbers and people right in all six but one: in `c34-before` the cage at the front right had 3 stars instead of 4. Mended by `star34.py`: the row's own last star copied one step to the right, only that spot changed (an edit prompt and pasted stars both failed in round 33).
- **Next (point 2312):** the page where the player decides whom to recruit or dismiss. The accepted Dormitory (`screens/building-8-dormitory-rooms.jpg`) has no place for recruits waiting to be hired; the Prison (`building-9-prison.jpg`) has its strip of pens.

## Round 35: who stays (the page behind "Go to ...")

Asked for in point 2312: "design the concept for the page where player choose who to recruit / dismiss etc". Four layouts as a playable mock, before any drawing (the page's mock tab, "Who stays"; "Go to Dormitory" and "Go to Prison" at the end of the reveal now lead there). **Verdict: dropped (point 2319):** the player's own on the right are not needed, there can be very many newcomers, and the card must show what v5's does.

**What decides** (from v5's rules): everybody new is level 1 (R68) and the wage at level 1 is nothing, so neither is shown. Shown: stars, every skill, the five attributes, a personality trait, the weeks left before they leave (3, D-0605); for a captive the price once trained. The scarce thing is the room: 12 in the example, 40 late in the game; 8 pens. So the page must also answer "who leaves".

**Games looked at** (a quick web search on eight of them, the rest from Claude's memory, not checked):
| Game | What it does | Taken |
|---|---|---|
| Fallout Shelter | Newcomers stand in a line outside the door; you drag them into a room. Full: one of yours must be put out first, and there is no way to turn a waiting one away, which players complain about | A, B; dismiss and swap always there |
| Mount & Blade: Bannerlord | Two lists face to face, troops and prisoners moved across; recruiting blocked when the party is full | D |
| Metal Gear Solid V | A waiting room and a brig; the worst are dismissed by themselves when full, which players distrust | nothing leaves by itself except by the timer |
| Fire Emblem Fates | A prison of few places; per captive persuade, bribe or release | few verbs a person |
| Darkest Dungeon (memory) | Recruits listed beside the roster, dragged into it | A |
| Two Point Hospital | Applicants one by one as cards with traits; good ones are gone if you wait | C; the timer |
| Crusader Kings 3 | One prisoners' list with many verbs and a mass action whose effect surprised players | C shows each one's fate before Done |
| Battle Brothers | Dismissing costs morale without compensation; players reload to see a recruit's stats | everything is shown before the choice |

**The layouts** (`mock/choose.js`, data and pictures in git before round 36):
- **A. In the building:** the waiting people stand at the left, the Rooms tab at the right; a click shows them in a strip with Hire and Dismiss, or drag them into a room.
- **B. Line-up:** everybody across the hall, the picked one in a band, the player's own as a row at the bottom.
- **C. Cards:** all as cards, a tick each, changed freely; Done settles it at once.
- **D. Side by side:** the picked one against one of the player's own, skill by skill, swap with one button.
- **In all four:** the picked skill lights up who of the player's own has it, with its stars; full means "Who leaves?", answered by a click; dismissing one of the player's own asks once; everything can be undone. *Claude's:* all of it, for the designer to judge.

**Checks:** `node frames35.cjs <out> AB` and `CD`, side by side, under a minute: boxes, and hire, swap, drag, dismiss, undo, Done played through.

## Round 36: who stays, for a long list

Only the newcomers (point 2319), 40 in the mock, the late game's worth; Hire or Dismiss (Keep or Let go), one count of rooms left. **Verdict (point 2321): A's big card is good; its face grid is not, the list must carry the information.** B and C are in git (`bd0b1b1df` or its rebased copy).
- **A. Card and faces:** the picked one large with everything; everybody else as small faces (main skill, stars, last week in red), 40 without a scroll.
- **B. One by one:** one large card at a time, thrown right to hire or left to dismiss, or by the buttons; the faces in a strip below.
- **C. Wall of cards:** six full cards at a time, all facts open, the rest by scrolling.
- **In all three** (*Claude's*): sorted by stars; stars and one skill as filters; a filter can dismiss all it shows at once, asked once; one undo.
- **The people are v5's own:** `dump36.mts` rolls 34 recruits and 20 captives with v5's engine and reads what its card shows; those already in the reveal keep their name, skills and line, their background set by hand to fit. Pictures: v5's, except the reveal's ten. `choose_art.py`, `choose_faces.py`.
- **Checks** (`frames36.cjs`, in git): boxes; every one of the 80 people on A's and B's card (nothing overlaps, nothing cut); hire, dismiss, undo, filter, dismiss all, throw played through.

## Round 37: the big card and a list to compare in

The big card of round 36's A, and v5's Roster row for the list (point 2321). **Verdict (point 2323): looks good; larger stars, and recruits and captives together.**
- **A row:** face, name, stars, race, gender, weeks left; every skill with its stars, the main one lit, and the number of the attribute it works from. Nine rows at a time, the rest by scrolling; click or the up and down keys. Traits stay on the big card.
- **Dismiss or Let go marks:** the row greys with "Leaves" (a captive "Goes free"), the big card wears a band "at week's end", the button becomes Undo. The person stays in the list. A chip counts the marked and shows only them.
- **Filters** by stars or skill; a skill sorts the list by its stars; all shown can be marked, or unmarked, at once.
- **Checks** (`frames37.cjs`, in git): all 64 people on the card and in the list, every action played.

## Round 38: recruits and captives in one list

Round 37 with 24 recruits and 16 captives together, by stars (point 2323). **Verdict (point 2325): the marker of the two kinds must be better.**
- **A captive:** Capture or Let go, a steel-blue row with a bars mark; pens counted beside beds. Buttons show one kind only.
- **Stars** about 1.5 times larger in the rows (a line of their own, the row three lines, seven rows at a time) and on the big card.
- **Checks** (`frames38.cjs`, in git): all 40 fit on the card and in the list; hire, capture, mark, undo, filters, mark all, both ways in from the reveal.

## Round 39: a marker for each kind

Point 2325: a band at the row's left with crossed swords on gold (recruit) or cuffs on steel (captive), the same on a named plate under the big picture and on the filter buttons; the face's frame carries the rarity. Closed rings read as "three linked rings" and plain bars as "III" to Haiku; of five more shown to it unnamed, open cuffs were read at once. **Verdict: accepted, to be drawn (point 2329).** Checks: `node frames39.cjs <out> look` and `play`.

## Round 40: who stays, drawn

Three finished pictures over the mock's exact screens (point 2329): `c40-recruit-c` (Silvan), `c40-captive` (Odile, Capture or Let go), `c40-marked-c` (Ilyra and Runa leave when the week ends). **Verdict: accepted as core concept art (point 2332)**, saved as `docs/img/concept-art/opening/stays-1..3`.
- **How:** `shots40.cjs` (the screens; with `2.4` the list alone, large), `compose40.py` (prompts, references), `drawall.sh jobs40.txt` (1.5 to 2.5 minutes).
- **Lesson:** a dense list needs its portraits as close-ups and itself enlarged among the references, and every row's icons named; with full bodies as the reference the faces and some icons came out wrong. Even then about one letter or digit in a picture slips ("Obile", 8.6 for 7.6): `mend40.py` lifts the right letters out of the sister picture and lays them on the row's own ground. Copying a rectangle showed a seam.
- **Checked** (Haiku, painting beside mock, row by row): names, numbers, stars, icons, faces.

## Round 41: up to five at once

Asked for in point 2356: at most five, not ten. One row, larger. Page (new account, updated in place by `pack.py`): https://claude.ai/artifact/HRgxCMeD6AUtjbQhS2joHN (slug `8504b0ab-b2c1-4202-9f07-672bda3319ed`). **Verdict (points 2360, 2365): accepted;** `-before`, `-burst` and `-relic` stand, the person cards and the end are round 42's.
- **The five:** Ilyra (3 stars), the Captain's Axe (relic, 4), Runa (captive, 3, tied), Silvan (5), Odile (captive, 4, caged): every kind and every card in one pull. The relic was called a sword and always drawn as an axe; renamed.
- **How:** `mock/mix.js` (`mplace`), `frames41.cjs <out> <a|b|c>`, `compose41.py`, `api.py jobs41.txt` (paid API, GPT Image 2.6 Sunburst High, point 2350; 2048 x 1152, about 50 s and $0.07 to 0.08 a picture, five at a time). References: the mock's screen for what and where, the accepted round 34 picture for the finish, the people large where they are uncovered.
- **Added** (*Claude's*, after point 2319): the greeting in a bubble beside the 4 and 5 star people's cards.
- **Mended:** the burst gave the relic five stars; the count spelled out thing by thing ("the wrapped relic exactly four stars") came right twice. A flying hood with wolf ears read as a wolf's head: now limp cloth.
- `pack.py` leaves the older rounds off the page (`--all` brings them back); the single mock tabs show one at a time, the old ten is gone from them.

## Round 42: the talking card and the end with info cards (mock, then drawn)

Point 2360. On the page's mock tab, "The reveal"; "To the end" jumps to the last screen. **Verdict (point 2362): good; every fact on the 4 and 5 star card too, no "Go to ..." buttons.** Drawn with `compose42.py`, `api.py jobs42.txt` (High, $0.08 a picture; Medium was $0.074 and "terrible", point 2364): `c42-four`, `c42-five`, `c42-end`. **Accepted (point 2365)**, saved as `opening/reveal-3`, `-5`, `-6`. The end was drawn twice: the first gave every card a gold edge and the hall a banner with a sign; naming each card's edge colour mended it. `stars42.py` counts the stars. Every word and number checked right by Haiku.
- **A 4 or 5 star person's card:** the splash at the left, the sprite at the right saying the line. It lands celebrating (a captive angry), then holds one of three poses to compare: v6's talk pose, base, celebrate. The captives' talk and celebrate frames have no ankle cuff yet.
- **The end:** a full card under each (traits, skills, attributes; the main ones lit) or a short one (no attributes, larger sprites). `frames42.cjs <out> <a|b|c>` checks both also at the worst case: 8 traits, 6 skills, the longest line and name; everything fits.

## Handover: the opening mock

For the session that builds the opening (pt 2298). What is settled, and how to draw more of it, is in [concept-art.md](../../docs/design/concept-art.md) section 5; this is the groundwork behind it. Motions and timings are *Claude's*, liked in the mock but never ruled on one by one.

**Now at most five in one row (point 2356): round 41 and concept-art.md's floor table count, not "The ten" below.**

**Play it:** https://claude.ai/artifact/HRgxCMeD6AUtjbQhS2joHN, or `python3 pack.py`, then open `raw/page/index.html`. Switches: mixed (point 2310, the one that counts), strangers, captives, relics; the foyer by Gate tier; one or ten; uncover all or one by one; the two versions of each.

**The code** (`mock/`): `app.js` (one person, `who()` builds a figure on the floor), `ten.js` (the ten: `place()` the ten spots, `uncover10`, `all10`, `moment`), `relic.js`, `style.css` (all motions; the last blocks win), data in `people.json` (example people), `sit.json`, `cap.json`, `tied.json`, `fit.json`, `wide.json` (sizes against a standing body). `reveal.js` and layouts A to C are dropped tries.

**The ten:** on a 1600 x 900 stage, back row feet at y 622, a person 455 high; front row at 862, 540 high; 280 apart, the rows shifted by 54 against each other. Caged captives smaller: 340 and 398, the cage 1.42 times the person.

**The reveal, in order:**
1. Shake, rays rising: 0.42 s plus 0.22 s a star (in "uncover all" 0.24 plus 0.09).
2. A flash in the rarity's colour; the cover flies off up and to the left, turning (0.95 s), the thing from the back separately. A cage bursts, or bonds snap, in a ring of pieces (1.2 and 1.1 s).
3. The person stands there in the celebrate pose (captives: angry); a sitter jumps up with squash and stretch (0.8 s), the seat fades. Then the calm pose.
4. A 4 or 5 star: the big framed splash for up to 2.3 s, a click ends it. Weakest first in "uncover all".
5. A click on a person: the splash, facts and line, Hire or Dismiss (Keep or Let go).

**The outline:** `--ol` in `style.css` (four drop shadows of 2.5 px and a soft one in the star's colour); the cages' is baked by `outline.py`, outside only. **The cuff:** `cuffs.py`, places in `raw/ankle/marks.json` corrected by `cuffs-fix.json`, chosen from `cuffs-cands.py`'s labelled tries.

**From drawing to art:** prompts `compose*.py`, drawn by `drawall.sh <jobs>`; cut by `covers6.py` (standing), `covers8.py` and `covers9.py` (sitting), `covers11.py` (captives), `relics.py`, `scenes.py` (foyers). Raw sheets in `raw/pics` (`~/airaider-data`, not in git); the accepted ones also in `docs/img/concept-art/opening/samples/`.

**Checks:** `node mock/check-load.cjs <page>`, `check-tabs.cjs <page>`, `check-captives.cjs <page> <out>`, `check-relics.cjs`, `check-places.cjs`, `hit.cjs <page>`, `shot10.cjs <out> <recruit|captive> <all|each>`; one or two at a time, about a minute each.

**Not there yet:** star versions of the covers for all trades (four are drawn, the mock shows only the 3-star ones), covers for the other skills and races, captives beyond four looks, real relic art (the icons are v5's), sound.
