---
id: E-0663
title: "A merc's full page for v6: first concept pictures"
date: 2026-12-25
status: done
type: lab
question: What does a merc's own page look like in v6, with everything v5's page carries and the company's fifty people one click away?
verdict: "Accepted as working screens: the whole portrait, a woodblock strip in the rarity's colour with an ornament by kind, and facts on light paper over a faint woodcut drawing in the unit's three colours; nothing painted over the portrait survived."
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 2404): "merc full page is good idea. go on and creat the initial concept arts, but do check v5 first for what infos are needed ther."

## Setup

**What v5's page carries** (`screens/Merc.tsx`, `MercArt.tsx`, `Relations.tsx`, `Chronicle.tsx`):
- *The core, on one screen without a scroll (point 943):* name, epithet, stars, level, Power; race, gender, orientation, background, traits, style, body type, height; XP and Morale toward the next level and the one after; HP, wage, hunger; five attributes; every skill as level + bonus, stars, XP, the raise button (point 1034); the attack with its hit, damage a second and mods; injuries and their fee; the relic; the Morale list, a row a source, from its goods' pictures (points 1264, 1393); the room goods they like.
- *The rest:* relations, coloured by kind and strength (points 941, 1300, 1331); memories, newest first, behind a button (point 941); bio, archetype, voice lines; the written look and the redraw buttons; Talk, Train, Dismiss; the strip of everybody, with arrow keys.
- *A captive's:* price and Obedience in place of Power, level and Morale; a thrall's: Terror for Morale.

**The example:** Ilyra, elf archer, Lv 11, grown from the accepted recruit. HP, wage, attack and XP come from v5's engine; the Morale rows (they add up to 50), relations, memories and story are Claude's examples in v5's wording. `mock/facts.py` builds the fact sheets from the game's icons and faces; `compose.py` writes the prompts and `jobs.txt`; `api.py` draws (GPT Image 2.6 Sunburst High).

## Result

**Round 1,** six pictures, first try, $0.52. Page: https://claude.ai/artifact/V3JDYk6TTZHFVVDe7s8ad8 (slug `e311fade-c488-41fb-85a6-371bafdbd10b`, version `1798192414-7b40`, `page.py`).
- The page: `m1-a` framed portrait and facts in two columns; `m1-b` she stands in her own room (E-0642's elf woman's room), panels at the sides, relic and friends' portraits as things in it; `m1-c` one full painting, facts straight on it; `m1-d` everything a card on a table.
- Its second side: `m1-e` her circle of people, nearer means dearer, memories at the right; `m1-f` her diary.
- *Claude's:* two sides instead of one long page; Power, height, body type and the injury fee left off the pictures; redraw behind a brush button.

Haiku: every fact right on A to D (8 of 10 each); E 7 (Silvan's plate may read "Rrival"), F 7 (the crypt line touches its sketch). To mend on the picked one: the injury's mark is a plus sign, a bandage is better; D's portrait is small; the strip's numbers are small in C.

**Round 2 (point 2409): C as a working screen.** The designer picked C ("B doesnt work because her image isnt transpraent background"). C's painting had the same fault: it was painted anew to fill the screen. So the screen now uses the splashes as they are (3:4, opaque): one fades at its right edge into a dark blur of itself, which works for all 5,482. Same page, version `1798193180-2160` (`page2.py`; the pictures packed into five scripts, a publish takes 256 files).
- `mock/play/merc.html`; `mock/dump.mts` (forty mercs, their numbers from v5's engine, Morale's rows dealt to add up), `mock/art.py` (their v6 splash, face, sprite sheet), `mock/look.cjs` (screenshots, and measures all forty: nothing sticks out), `mock/click.cjs`.
- **When the right list does not fit:** it runs in two columns, the special things first, the needs below. The most v5 can deal (`merc.html#full`: 11 special rows, 7 needs, 7 skills, 3 injuries, 8 traits) fits. Past that this list alone scrolls. With few facts rows and gaps grow.
- **The greeting** is a bubble over the small figure; it takes the talk pose, then idles. **A click on it shows all eleven poses,** walking, working and attacking in motion; a click on the painting shows it whole.
- **The green arrows are gone:** they came from v5's code for raising a skill's stars, which is switched off there (D-0632). Claude's slip in round 1.
- The strip at the bottom and the arrow keys switch between the forty. The injury is a bandage. Relations and memories wait (the designer: "we can think how to do the relationship after").
- *In the mock only:* attack numbers of all but Ilyra are scaled roughly to the level; Train, Talk, Redraw, Back and the relic do nothing.
- Haiku: 7 to 9 of 10; no face covered, nothing cut. Four goods beside "+16" are tight on the fullest page.

**Round 3 (point 2410).** Two columns are liked, "otherwise looks good". Same page and files.
- **A skill at its cap** has a full red bar and a MAX tag. v5's rule (`skillLevelCap`): the lower of the stars' cap (2 a star + 10; 5 stars none) and what Morale supports. The tag's sign says which: a star, or Morale's face (its XP bar is full and Morale is short of the next level). The fullest merc's 2-star skills now stop at 14; round 2 had them at 18 and 16.
- **Her four faces** (neutral, happy, angry, shocked, cut from the splash sheet by `mock/art.py`) stand beside the eleven poses when the small figure is clicked.
- The page is at version `1798193668-0d74`. The face cut-outs needed the sheet's cyan divider line and the magenta fringe trimmed (`clean` in `mock/art.py`); v6's own cut must do the same.
- **The next level's badge** at the top right is gone; the XP and Morale bars run the full width.

**Round 4 (point 2412).** Same page, version `1798194021-deff`; its first tab now opens on Silvan, who has an epithet.
- **Each skill's natural cap** (its stars': 2 a star + 10) stands small and grey after the level: 11/18. A 5-star skill has none and shows none.
- **The epithet** stands in quotes under the name, from v5's pool and by its rule (a 5-star skill, a first skill at 20, or 20 years), so only Silvan and Thessa of the forty wear one. With more than one earned, a click changes it (point 1284: a list to switch between).
- **In grey under the tags:** height, body type, Power. The injury's fee is grey inside the worst injury's tag (v5 bills the worst one next).
- **The four faces** carry no names.
- *Claude's:* the table's body types in plain words: bara Massive, hunk Muscular, musclegut Stout, bear Burly, thick Heavy. Height and body come from the unit table (E-0564), Power from v5's engine.

**Accepted (points 2414, 2415): the interface.** Power came off (deprecated for v6, FT-123); version `1798194338-2675`. What is left is the look: "the dark part is weird".

**Round 5: the dark side, drawn in four ways** (page version `1798194474-ecab`, tab Backgrounds; $0.26) (`compose2.py`, `jobs2.txt`, `prompts/m2-*.txt`; Silvan's working screen as the reference, only the ground behind the facts changed): `m2-a` the portrait's own place goes on across the screen, the facts on smoked glass; `m2-b` an open book, the facts in ink on parchment; `m2-c` a hall with the portrait in a gilded frame, the facts on leather boards; `m2-d` wine-red brocade with gold leafwork.

Haiku: in all four every fact is right and Silvan is unchanged. A 8 of 10 (small green numbers over a lively ground), B 7 (green and grey weaker on parchment, the bubble crosses the fold), C 8 (the frame hides his lower legs), D 7.5 (the brocade is busy behind small text). *Claude's:* C, B and D need one ground for everybody; A needs the portrait's own place carried on for each of the 5,482, about $360 at $0.066 a picture, and again for every redraw; or a set of shared places, not tried.

**Round 6 (point 2418): six more in the spirit of B and D** (`compose3.py`, `jobs3.txt`, `prompts/m3-*.txt`): one rich made thing for everybody, ornament at the edges only. `m3-a` a midnight-blue illuminated page; `m3-b` painting paper, the portrait ending in brush strokes; `m3-c` emerald velvet with a gold embroidered border; `m3-d` parchment sheets on the brocade (B and D together); `m3-e` a lacquer and gold-leaf folding screen; `m3-f` a painted star chart.

Page version `1798194836-3700`, tab Backgrounds (letters E to J there), $0.40. Haiku: every fact right in all six. E 8.5 (the edge sinks into the blue; a little flat), F 7.5 (strokes run behind the attack and the strip), G 7 (a hard gold line at the portrait, crowded dividers), H 8 (the sheets hang at different heights), I 8.5 (blossoms busy near the top icons), J 7.5 (lines behind numbers). *Claude's pick:* E.

**The pick (point 2420): F, its brush strokes in each unit's own three colours,** and a different UI for thralls and captives. Neither is drawn yet.

**Round 7 (point 2422): F as a working screen,** version `1798195588-131f`, for all forty.
- **The paint:** four brushworks and one bare paper, drawn once for everybody (`compose4.py`, `jobs4.txt`, `prompts/st-*.txt`; $0.28). `mock/strokes.py` turns black paint into transparency: one cuts the portrait's right edge, the others are tinted by the page.
- **The colours** (`paint` in `mock/play/merc.html`): the unit table's `palette`. The palest is the great wash, the livelier of the other two the paint past the portrait's tips and the interface's accent (the level's ring, the main skill's box, XP bars, lines), the last the small accents. Pale ones are deepened and all are thinned with the paper's cream; stars, Morale's teal and the red MAX stay the same for everybody.
- **Readable by measure** (`mock/contrast.cjs`): where the words stand, ink at least 11 to 1, the green, red and grey at least 5.4 to 1, on the worst of the forty. The paper lies a little thicker behind the facts, and the paint thins out there.
- *Mended on the way:* strokes at full strength behind the first column (2 to 1), a soft straight fade that read as a seam, paint multiplied over paint (muddy).

**Round 8 (point 2422, "then demo the thrall then captive"): the thrall's and the captive's page as working screens,** version `1798196303-c61a`, on the same page: eight thralls and eight captives join the forty mercs in the strip.
- **Same everywhere:** the portrait ending in brush strokes in the unit's own colours, the small figure with its greeting and poses, attributes, skills, the strip.
- **The thrall:** dark slate paper, chalky paint, black iron corners. Terror (a chain) in Morale's place, from Food, Discipline and Wellbeing with their goods, the moodlets, the relic and "Too few masters" (Control short); no wage; a "back to the pens" button.
- **The captive:** two record sheets nailed onto brown wrapping paper, little paint. The price, Obedience ("Trained" at the end) with the Broker's Hall and its weeks, the side quest that wants them (name, gold, weeks), and two big buttons with the trainer's face and the weeks: Make a thrall, Win over. A "let go" button. No level, Morale, HP, wage, injuries, attack or relic, as in v5's `CaptiveCard`.
- **Making:** three pictures (`compose5.py`, `jobs5.txt`, `prompts/pp-*.txt`: slate, wrapping paper, iron; $0.17). People: `dump.mts others` (v5's engine for HP, price and Terror's table; greetings of v5's pool for thralls; a captive's Obedience, weeks to train and client are made up for the sample).
- **Checked:** all fifty-six fit (`look.cjs`); worst contrast where words stand 5.3 to 1 (`contrast.cjs`); the built page clicks through (`click.cjs`).
- *Mended on the way:* goods pictures ran into their numbers (the thrall's needs now take the whole width), the palest paint glowed on slate, and the captive first looked like the merc's page in brown with its lower half empty (now a sheet ends where its facts end). The loudest paints (Renji's red, Thessa's purple) are held to one strength, on the mercs' pages too (`calm`).

**Round 9 (point 2428): smaller splotches, many of them, one light paper for all three kinds,** version `1798197535-1d6f`.
- **The portrait keeps more of itself:** the paint's shortest tips stand at 715 of 860 px and the longest at 846 (before, a tenth of the rows ended before 660 and half before 734); the paint past them ends by 935 (before about 1060). The great washes are gone.
- **The pattern tells the kind** (`compose6.py`, `jobs6.txt`, `prompts/sp-*.txt`; 28 pictures, $1.54): mercs brush strokes; thralls scraped bars, sawteeth, a lattice, charcoal and roller blocks; captives splashes, blots, flicked lines, cracks, holes. The rag smear (`c-e3`) was muddy and is not used.
- **Many of them** (`mock/strokes.py`, `paint` in `merc.html`): each edge is two drawings one above the other, joined where their tips agree; six edges a kind, twelve pairs of small marks, each mark sheet turned one of four ways: 1,152 looks a kind before the colours, fixed by the unit's id.
- **Paper:** the merc's for all, a shade cooler for a thrall, a shade browner for a captive; the dark slate and the nailed sheets of round 8 are gone, iron corners and nails stay, smaller.
- **Colour:** when a unit's lively colour is a grey, its most colourful one leads instead (Jaro's greys read as dirt).
- **Mended:** a rounding slip shrank a name to its smallest size on five captives, five thralls and 22 mercs; the two big buttons of a captive stand in line.
- **Checked:** all fifty-six fit; worst contrast where words stand 5.3 to 1; the built page clicks through.

**Round 10 (points 2434, 2435): three colours at the portrait, a new paint for the thrall, an icon beside the name,** version `1798199742-0819`.
- **Three colours:** round 9 had dropped the washes that carried two of them. Now three different edges lie one over the other (`#w5` palest, `#w1` lively, `#w6` third). By count (`mock/colours.cjs`) each covers at least 12% of the painted strip on all fifty-six; two near twins in a palette are pushed apart in lightness. A unit whose table colours are all greys and browns (Jaro) stays so.
- **The thrall's paint, five to choose from** (`compose7.py`, `jobs7.txt`, `prompts/th-*.txt`; 15 pictures, $0.83; switch A to E on the thrall's tab): A smoke, B ink bleeding into wet paper, C paint running down, D scratches, E burnt paper. Haiku: smoke 8, bleed 6, scratch 5, runs 5, burn 4. No iron corners.
- **The icon:** point 2435's.
- `mock/strokes.py` builds each kind on its own and keeps it (6 seconds; `strokes.py smoke` builds one again).

**Round 11 (points 2439, 2440): torn, burnt paper for the thrall, drawn symbols by the level, one even paper,** version `1798200405-745c`.
- **The thrall** (`compose8.py`, `jobs8.txt`, `prompts/tp-*.txt`; `torn` in `mock/strokes.py`): white torn sheets with scorched edges, drawn on real transparency and kept in colour. The page multiplies a unit's colour into the white, so the burns stay brown: the portrait itself and three sheets below it, one a colour, with a small shadow each. Tears that reach far (2, 3, 5) had to be squeezed and looked jagged; the six in use (1, 4, 6 to 9) stay near one line. Smoke and the four other paints of round 10 are gone.
- **The symbols** (`prompts/sy-*.txt`, `mock/symbols.py`): five sets of three, switch 1 to 5 on the three tabs: 1 shields (`sy-4`), 2 wax seals (`sy-3`), 3 cast medals (`sy-1`), 4 plain objects (`sy-2`), 5 hands (`sy-5`). Haiku, also at 44 px: shields 8 and the easiest to tell apart, seals and medals 7, objects and hands 6.
- **The paper:** no lighter patch behind the columns. Worst contrast where words stand: 5.3 to 1.
- 14 pictures, $0.78 ($4.78 in all).

**Round 12 (points 2442, 2443): the shields, and the thrall's portrait burning into ashes,** version `1798201391-89c4`.
- **The ashes** (`compose9.py`, `jobs9.txt`, `prompts/as-*.txt`, nine pictures, $0.50; `ash` in `mock/strokes.py`): drawings of a black sheet crumbling into flakes are taken apart flake by flake. The piece still whole is the portrait, which browns and fades into the paper over some 70 px; flakes at its edge are crisp bits of the picture, the next ones charred, the others in one of the unit's three colours, thinning out past the first column. Six edges of three drawings each, joined so that no flake is cut.
- *Tried and dropped:* large flakes (read as torn paper and confetti), an ember line round the edge (read as lightning), a dark crisp rim (torn paper again).
- **Colour:** the most colourful of a unit's three always leads, before only when the others were grey; its paint is thinned less.
- **The symbols:** set 1, the shields; the switch is gone.
- The demo opens on Tala and Ruzga.

**Round 13 (point 2449): chains and whip marks in place of the ashes ("its bad"),** version `1798202335-57af`; switch A chains, B whip marks, C both on the thrall's tab.
- **How** (`compose10.py`, `jobs10.txt`, `prompts/wm-*.txt`, 20 pictures, $1.11; `marks` in `mock/strokes.py`): tall drawings, 1152 x 2048, so that one fills the page's height without squeezing or joining. A chain drawn alone runs on mirrored below its end, so its links meet; lashes drawn apart are taken one by one and coloured in turn. They lie in front of the portrait's edge, in fuller colours than the paint of the other two kinds.
- *Lesson:* one mark, one colour. Three sheets full of marks over each other read as one wash, however good each drawing is.
- *Dropped:* ropes (messy), counted days (read as dirt), chains that carry the portrait's own picture.
- Haiku: chains 8 and 7, both 6, whip marks 6 and 4 (read as brush swipes).
- Facts: worst contrast 5.3 to 1; all fifty-six fit.

**Round 14 (point 2451): the thrall's whip marks as one dense band,** version `1798202843-87f4`; the switch is gone.
- **How** (`marks` in `mock/strokes.py`; three new sheets of broad lashes, `wm-whip-d4` to `d6`, $0.17): every lash is cut out on its own; about 45 broad ones and 15 thin ones, two in three of those slanting the other way, are laid down the edge, each cutting a hair's gap into those below, so the three colours never mix; each takes the colour used least so far. A dark tone lies under the band and closes every gap. To the left, over the portrait, the band blurs and fades out (x 720 to 520). Six bands.
- **Checked:** the edge covered on 100% of its area in all six (the worst 40 rows 92%); before the dark ground 71%. All fifty-six fit; worst contrast 5.4 to 1 for a thrall.
- Haiku: edge covered, left side soft, faces, hands and facts clear; it calls the marks brush streaks (4 of 10 for the band), as it did the ones the designer approved; Burkloz's olive and brown are muddy.

**Round 15 (point 2453): few and huge marks, after the merc's,** version `1798203619-f67d`.
- **Measured** (`mock/paint.cjs`, `mock/paint.py`: the share of paint by 40 px columns): round 14 had more paint than the merc page, but each lash was about 35 px thick against a merc stroke's 100. Now the share follows the merc's nearly column for column.
- **Thrall** (`compose11.py`, `jobs11.txt`, `prompts/bg-whip*.txt`): 17 huge lashes drawn, 80 to 105 px thick; eighteen a band, fifteen down the edge and three across them. The ground below them is lighter, it had read as sludge.
- **Captive** (`prompts/bg-drop*.txt`, `tall` in `mock/strokes.py`): six tall drawings of big round drops, the larger ones 80 to 180 px across (before 25 at most), one a page, no joins. The third colour stands further out, each colour has at least 10%.
- Ten pictures, $0.55. Checked: all fifty-six fit, worst contrast 5.3 to 1, lash bands without gaps.
- Haiku: big and bold, no cuts, no face covered; dull palettes still go muddy (Burkloz; grey drops over a dark picture).

**Round 16 (point 2457): the captive undone, the lashes bite the page,** version `1798204041-904f`.
- **Captive:** the marks of round 14 again, the same to the byte. The big drops were "ultra ugly"; their drawings (`bg-drop*`) are unused.
- **Thrall** (`marks` in `mock/strokes.py`): the lashes begin at about x 610 to 700 and are full from about 765 (before 520 and 760). Five of the fifteen are bitten out of the page by the portrait itself, as the merc's strokes are. Each lash's far end runs dry in streaks along its length, and each comes softly out of the picture along its own length, so that the paint has no straight start.
- Checked: all fifty-six fit; worst contrast 6 to 1 for a thrall; every colour at least 12% on all.

**Round 17 (point 2460): the picture whole, one sharp line, the paint on the paper's side,** all three kinds, version `1798204529-3b75`.
- The picture shows 824 of its 860 px and ends in a straight line; it lies over the paint, so no mark can touch it. The marks stay each kind's own: brush strokes, whip lashes, ink drops, in the unit's three colours, and thin out from the text's first pixels (912) to nothing at 1000 (`LINE`, `SHIFT`, `REACH` in `mock/strokes.py`).
- **Measured** (`mock/line.cjs`, `mock/line.py`, eight of each kind): the paper's edge is painted to 95% or more on all; paint over 6 to 26% of the text's first 60 px, none after.
- *Lesson:* the picture is what the player opens the page for. Sixteen rounds of torn, burnt, brushed and lashed portrait edges all took some of it away; decoration goes on the paper.

**Round 18 (points 2463, 2464): how picture and paper meet, by concept art,** version `1798204857-aa02`, first tab of the page.
- **Six ideas, each for merc, thrall and captive** (`compose13.py`, `jobs13.txt`, `prompts/tr-*.txt`, 18 pictures, $1.01), painted from our own screens of round 17: A a slim border; B the artist's own idea; C a border and paint all round the paper; D a border and tinted paper, no paint; E a frame round the whole paper; F the paper lying over the picture's edge. Materials after the shields: gold and crimson, iron and chain, wood and rope.
- **Nine borders ready to build** (`compose12.py`, `jobs12.txt`, `prompts/bd-*.txt`, $0.50): straight, cut out, running off top and bottom; not on the page yet.
- Haiku: nothing covers portrait or text in any; B and D 8 (B's kinds the quickest to tell apart, D's tint the clearest colour cue), A and F 7, C and E 6.5.

**Round 19 (point 2466): tinted paper, a drawing behind the facts, a border by kind,** in the working screens, version `1798205536-6bbb`. A trial of six of the 54: wolfkin man merc, catkin woman thrall, orc woman captive, dragonkin woman in all three kinds.
- **The drawings** (`compose14.py` with the table of all 18 creatures, `jobs14.txt`, `prompts/dc-*.txt`; square, $0.108 each, $0.65): a woodcut in three pure inks, red the creature, green the plants, blue the rest. The inks come apart without mixing, so one drawing takes any unit's three colours. All 54 would cost about $5.80.
- **On the page** (`mock/deco.py`; `#dw`, `#ti`, `#bd` in `merc.html`): an even tint of the leading colour; the lines print at 60% in the open paper and fade softly behind words and numbers, the paper keeps one colour. Borders 40 px wide, repeating without a seam: gold studs on crimson, iron bar and chain, post and rope. The splotches and the captive's nails are gone.
- **Checked:** contrast behind the words at least 4.3 to 1 (`mock/contrast.cjs` now measures only there); all fifty-six fit. Haiku: wolf 7, cat 7, thrall dragon 6, captive dragon 5, bison 4: a captive's bars and rope are lost behind its two big buttons.
- *Lesson:* masks do not load from disk; pack them as data in a script (`deco.js`).

**Round 20 (points 2469, 2470): calmer paper, the wolf in two colourings.**
- **Calmer:** the tint 6% (was 12%), the lines 42% (was 60%) in duller colours, almost gone behind the words; the worst contrast there 5.2 to 1 (was 4.3).
- **The wolf,** a switch on the merc's tab: A a colour each for wolf, plants and details; B the three colours dealt out at random over the same drawing, stroke by stroke, long joined lines changing on their way (`mock/deco.py`), so the wolf itself is a third of each.
- **A thrall's creature lies at rest and free;** the chain is an ornament winding among the plants (cat and dragon redrawn, $0.22). An animal on a collar and chain was senseless.
- **All 18 being animals was Claude's choice.** Put to the designer: animals for wolfkin, catfolk and dragonkin, for the others a tree or glade (elves), war gear (orcs), a place of their homeland (humans).

**Round 21 (point 2472): mixed colours it is; five strengths,** version `1798206027-814e`.
- **B for all:** the drawings are now asked for in one black ink (`compose14.py`), `mock/deco.py` deals out the colours. Older three-ink pictures work the same.
- **Five strengths** as mocks side by side and as a switch on the merc's tab (`STR` in `merc.html`: lines, tint, most colour): 1 34%, 2 27%, 3 20%, 4 13%, 5 as 2 but nearly grey; the ink's worst contrast behind the words rises from 8.7 to 9.6, small grey words from 5.4 to 5.9.
- **The wolfkin's other five** drawn ($0.54), not on the page yet; a captive's bars and rope now run along the sheet's edges.
- **Open: the separator between picture and paper is ugly** (gold studs, chain, rope post); nine drawn pieces are in `raw/pics/bd-*`.

**Round 22 (points 2473, 2475, 2476): strength 2, and the picture as the unit's card,** version `1798206598-998e`.
- **The separator is gone:** the picture stands in the usual rarity card (cream margin, painted band, ink line; gold leaf from five stars; a half star striped). The frame was painted once plain and once with gold (`compose16.py`, four pictures, $0.33) with its band in pure red, which `mock/deco.py` takes out as a mask; the page dyes it (`BAND`, the colours of the other v6 screens). The gold flourishes stay at the top only, words stand in the lower corners.
- **Two seats** (`FRM`, a switch on every tab): A the whole height with the faces beside it, B above the row of faces, the picture about a tenth smaller.
- **Checked:** all 56 people fit in both; no name, tag or height line touches the frame, the bubble or the small figure (`mock/over.cjs`; it first found 16 names under the bubble in B and gold under the text of two); contrast behind the words at worst 8.5 for ink, 5.3 for small grey words.
- **On the page too:** a tab with the five rarities, one with the wolfkin (their new drawings; no wolfkin thrall in the sample).
- **Not used:** six separators in woodcut ink (`compose15.py`, $0.26), drawn before the card was suggested.
- **Art on paper** is written down in [docs/design/art-on-paper.md](../../docs/design/art-on-paper.md).

**Round 23 (point 2478): the card is ugly, only its right side stays, as the separator,** version `1798206785-274e`.
- The straight part of the painted frame's right side, stretched to the screen's height (`cs-*` in `mock/deco.py`; `SIDE`, `BAND` in `merc.html`): ink line, band of about 30 px, cream margin; a gold leaf line from five stars; a half star striped. The picture is back at its full size, the row of faces at its full width.
- Checked: all 56 fit, no text touches the strip, contrast as in round 22. Haiku: a tidy seam, five colours apart, grey the weakest beside the cream.

**Round 24 (point 2480): six strip designs in the rarity's colour, by kind, and a small fade,** version `1798207048-1bd3`.
- **Six sheets** (`compose17.py`, $0.34, a screenshot of the page as reference), each merc, thrall and captive in green and in amber: A tooled book leather, B silk ribbon, C manuscript border, D woodblock print, E marbled paper, F the artist's own idea. Laurel for a merc, chain for a thrall, rope and bars for a captive.
- **In the real screens:** `mock/strips.py` cuts each strip out, finds its repeat and melts the seam; 56 px wide; grey, blue and purple are the green one with its colour turned, for the mock only.
- **The fade:** the paper runs into the picture over about 60 px, plain (`fade`) or with a wash of the rarity's colour (`wash`). A choice of all eight on every live screen (`SEP`), side by side on "Eight ways to join them".
- **Haiku:** A and B quietest, E muddy, F the busiest; the three kinds are told apart by ornament only, thrall and captive close in A and B; the fades soft without a hard line, the blue wash looks dirty.

**Round 25 (point 2482): the woodblock strip, final set; both drawings end at it,** version `1798207332-c228`.
- **Fifteen strips** (`compose18.py`, three sheets, $0.17, the woodblock sheet as reference): merc laurel, thrall one big chain, captive bars with a knotted rope and no leaves, each in grey, green, blue, purple and amber with gold leaf. `mock/strips.py` cuts them to repeating pieces.
- **The portrait** is 804 px wide instead of 860 with its right edge cut, so its whole width shows; **the paper's drawing** starts at 854, where the strip ends (before, 32 px of it lay under the strip).
- **Checked:** all 56 fit, nothing touches, contrast at worst 8.5 for ink and 5.3 for small grey words, the drawing as strong as before. Haiku: laurel, chain and rope known at once; the captive's bars hard to see behind the rope at this width.
- **Not drawn:** a half star's strip (units' stars are whole in the sample).

**After acceptance (point 2546): the carried relic's card has the relics' wood carving** at its left end, in place of the painted band round it (`mock/play/merc.html` `.rl .wb`, `mock/strips.py`); saved pictures 2 and 4 changed there only. Version `1798214582-dff3`.

**Round 26 (point 2485): the boxes see-through,** an outline and no fill, on the paper and over the portrait. All 56 fit; behind the words at worst 8.6 for ink and 5.3 for small grey words, the tags over the portrait at worst 6.5 (`mock/tags.cjs`; `mock/boxes.cjs` lists whatever still has a ground of its own).

**Accepted (points 2486, 2487).** Six screens saved as concept art (`docs/img/concept-art/merc/`), the strips as pieces for v6 (`merc/strips/`), the eleven drawings (`paper/drawings/`); notes for the implementor in concept-art.md (FT-124), the 43 drawings left are FT-127.

**Half stars (point 2489):** twelve striped strips by code (`mock/halves.py`, no new drawing): each piece's ground, found as the dark colour that covers the most, runs in diagonal stripes of its rarity's and the next one's colour, closing where the piece repeats.

## Next

Relations and memories, and the redraw side, when the designer comes to them.
