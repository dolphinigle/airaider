---
id: E-0670
title: "v6 icons drawn on paper: goods, skills, traits, buildings and tiles, first concept pictures"
date: 2026-12-25
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: How do v6's icons, building icons and production tiles look when they are drawn on paper, and do they read at play size?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## START HERE (2026-12-26): back to the icons

**Settled:** icons are colour woodcuts (points 2559, 2582), a building's icon is its tool on a hanging shop sign (2596, `s-obj`), four icons a call (2554), work tiles are square colour woodcuts on the accepted dark building screens (2576, 2577); paper and borderless building screens were tried and refused (rounds 4, 5).

**The list (2026-12-26):** `icons.txt` (every icon by meaning, 31 groups; its head explains the marks), counted and checked against v5's names by `python3 count.py`: **851 to draw** (441 things of the world, 279 interface, 131 work tiles; 19 tiles are drawn; relics wait for their rework, point 2592, moodlets and weather for v6's events, settings for v6's settings, point 2597), 57 more we could do without (29 abilities, 21 second recipe tiles, three goods for later scenarios with their tiles, the fallen), 213 sheets of four, about $13 at 1024 px (decided: 512 px an icon is enough), a tenth redrawn. The page's tabs: Personality (words to check), Factions, Samples (accepted, point 2596), The list. Sources: v5's data and interface code, all accepted concept screens, the v6 design pages, D-1103 points 1900 to 2582. The 28 personality and mood icons are agreed in words (`concepts.txt`, point 2605). Asked: the pilot of the 28, the 57, the painted shields, anything missing.

**DONE (2026-12-26): every icon is drawn, 902 pictures (point 2613), and accepted, pale signs included (point 2624).** The page (same link) shows them all by group, and a tab To pick for nine icons with other ideas (idea A stays). Words: `table.txt` (927 lines, 25 share another's drawing; `python3 table.py` checks it against `icons.txt`) and `concepts.txt`. Which picture is which icon: `where.json` ("Group / Name": sheet-cell), written by `rest.py`; cut icons `raw/cut/ID.webp`, with a paper rim for dark panels `ID-r.webp` (384 px; sheets in `raw/pics/`). **Buildings:** plain icons `b-*`, empty signs `sg-*`; `python3 signs.py` puts them together (`raw/cut/on-NAME.webp`, `sign-FAMILY.webp`): run it before `all.py` when either changes. Page: `python3 all.py OUT` (`all.html`; `-c` adds contact sheets for a check). **To redraw some:** change their lines in `table.txt`, write a sheet of four with `icons4` / `famsign` / `tiles4`, run `draw-codex.sh`, `put()` them in `rest.py`, run `all.py`. Then: put the icons in the v6 assets when v6 needs them.

**What the designer's answers on the 28 teach:** plain, known signs win (lion, hen, volcano, thorns, snake, coin bag, torch, hourglass, two mugs); refused were signs one has to work out (stones, feather, bowl, cloak, heron) and ones that say something else (a snail = slow, finger to lips = library). v5's own idea is often the best: look at E-0384 `gen.mjs` first. Offer three choices for a refused one.

Wording: `prompts.py` (`icons4()` icons, `famsign()` buildings, `FAC` factions, `C` tiles); draw on the Codex subscription (point 2621): `bash draw-codex.sh ID` for each line of `jobs-X.txt`, two or three at a time (`python3 api.py jobs-X.txt` is the paid API, only on the designer's word); the old page of the first rounds: `page.py`, `page.html`.

**In hand:** the way-b sheet `ic-b` (sixteen icons on one sheet, sizes uneven: redraw in fours), 18 work tiles (`c4-*`), and three woodcut sheets first shown with the list: `w-bld`, `w-bld-s` (buildings at 2048 and 1024 px), `w-mix`. The page: https://claude.ai/artifact/JafyBmXdRtF4XQ5yH9rz8p. The font: FT-129. Cost so far $15.54.

## Question

The style is settled in words and by one cut-out (D-1103 point 2524: "looks like drawn on paper", `docs/img/concept-art/paper/icons-on-paper.jpg`), but no icon had been drawn for itself. The designer (point 2547): "pls start with initial concept arts for those." Open: how the ink and paint are laid; what a building's icon shows (a small house, a tiny room, one object); whether the work tiles are on paper too. FT-129.

## Setup

`prompts.py` writes `prompts/`; `python3 api.py jobs.txt` draws (GPT Image 2.6 Sunburst, High, transparent, text only, about $0.11 a sheet; costs in `raw/cost.json`); `page.py` cuts the sheets and builds the page.

| Sheet | What |
|---|---|
| `ic-a`, `ic-b`, `ic-c` | the same 16 icons (resources, skills, goods, a trait, an attribute, weeks, the tile brush) three ways: ink and watercolour (nearest the model), colour woodcut, ink and opaque paint |
| `bld` | Farm, Smithy, Tavern, Prison, each as a small house, a tiny open room, one object |
| `t4-*` | round 2: twelve more tiles, four a sheet |
| `tile` | nine work places seen from above: Farm, Smithy, Kitchen |

## Result

**Round 1 (five sheets, $0.51), on the page https://claude.ai/artifact/JafyBmXdRtF4XQ5yH9rz8p** (slug `8e5eeabd-9a9d-480d-86cb-43671831a9f1`; `page.py`, `page.html`, checked by `look.cjs`). Every icon came back whole, apart and truly transparent (code). Haiku named every subject on all five sheets. Weak: the shackle can pass for a bracelet; the arm ends in a stump; sizes in one sheet vary; on `bld` the horseshoe floats over the anvil. Small (its guess, from a shrunk picture): C reads best, B's cut lines blur. On dark panels the icons get a thin rim of paper by code.

The designer on round 1: a building's icon is **one object** (point 2553); icons are drawn **four to a call** from here on (point 2554); show the icons on the concept art's papers, and the tiles in the building menu.

**Round 2 ($0.32, three sheets of four tiles, `jobs-t4.txt`):**
- **On the papers:** the cut-out icons on E-0669's empty sheets and woodcuts at real screen size, by code, A, B and C switched in place; the buildings as one object.
- **Tiles in the menu:** `menu.cjs` runs a copy of E-0642's clickable menu (`raw/bm`, its `build-img.py` with the paths changed) and swaps only the tile pictures: Farm week 25 (12 tiles at 128 px), Smithy week 80 (41 at 69 px), painted and on paper. Haiku on both: the painted ones are told apart faster by their colours and fit the painted room; the paper ones blur into one brown at 69 px.

**The designer on round 2:** the colour woodcut is the main icon style (point 2559); the full icon list not yet; first the tiles, inside the accepted production building concept art, not the mock.

**Round 3 (tiles, $0.27, five 1024 px sheets of four, `jobs-c4.txt`, "its own leading colour for each picture"):** `concept.py` sets the tile pictures into `building-1-farm.jpg` and `building-3-smithy.jpg` by code, two ways (watercolour, colour woodcut) beside the painted original; rims, badges, bars and labels are the original's pixels, the goods and states come from the mock's order. Haiku found no paste fault. A 1024 px sheet costs $0.054, a 2048 px one $0.108.

Drawn before the designer said to wait, not shown yet ($0.27): `w-bld`, `w-bld-s` (the four building icons as woodcuts, at 2048 and 1024), `w-mix` (shackles, arm, iron, steel).

**The answer on round 3 came relayed by folder 1's session** (typed there by mistake, its words), so no D-1103 point until the designer confirms it here: "colour woodcut for tiles then. i think we need to fix the concept art for this farm/smithy though, it is very jarring compared to the rest of the game that has a paper feeling. can you try?" It would change point 2496 ("the buildings one are fine because semi transparent").

**Round 4 (the building screens on paper, no cost, nothing drawn):** `paper-assets.py` cuts E-0669's accepted sheets, unit cards and woodcuts; `paper.cjs` restyles the copy of E-0642's mock (same places and facts) and takes the pictures `raw/look/pp-*`. **1:** paper sheets over the full painted room. **2:** the whole screen one paper page, the room a toned-down painting with a torn edge on it. Both: the woodcut tiles, the accepted rarity cards, the woodcut coin, gem and hammer; the goods' own icons are still v5's. Haiku's faults mended (the away worker's card, red bands, a long name, a wrapping row).

**The designer on round 4:** "ok paper is ugly. can you try dark woodcut tiles, but without the borders? so just make it like gradient dark or something. its the borders that makes it look wierd i think"; "also make the tiles squares instead of rectangles".

**Round 5 (no cost):** `dark.cjs`, on the same copy of the mock: no panel frames, the dark fades into the room from the right, the top, the bottom and behind the switches; no row boxes; square woodcut tiles (128 px on the farm, 69 px in the smithy). `dk-*-2` has no coloured rims on the tiles either (the bar, the shade, the Zz and the red band tell the state), `dk-*-1` keeps them. The crew stand on the accepted rarity cards; the goods' icons are still v5's.

**The designer on round 5 (D-1103 point 2576):** "ok the accepted one really is the best. lets stick with that then. just change the tiles to squares, and make it in the woodchip artstyle."

**Round 6 (no cost):** `square.py` edits the accepted pictures themselves: each tile narrowed to a square with its own rim, badge, bar and labels, the freed panel filled from round about, the woodcut set in whole. Same rows and columns, centred; no pixel outside the tile grid changes. Haiku found no seam, ghost or cut label. Only these two accepted screens show work tiles.

**Accepted (D-1103 point 2577):** "ok looks good. save and record. then swap them, then rdy for compact and we return to icon work." Both replaced `screens/building-1-farm.jpg` and `building-3-smithy.jpg`; the scripts read the old ones from `raw/before/` (git 076e00eff).

**Round 7 (2026-12-26, $0.59, eleven 1024 px sheets, `jobs-s.txt`):** the designer: "i think the building one doesnt work. its too similar to skill"; "yes hanging shop sign can try"; "also pls create one sample per each category"; "pls ignore relics, its being reworked completely." `s-obj` (Smithy, Kitchen, Mine, Tavern: the tool on the sign), `s-fix` (the place on the sign), `k-0` to `k-7` (one icon a group, `SAMPLES` in `prompts.py`), `k-tiles`. On the page's first tab. Haiku: `s-obj` reads and its four signs are one shape; on `s-fix` furnace and oven look alike, and the tunnel and barrel crowd the board. The injured arm (`k-6`) is a headless body with a stump: redraw. The rest whole and nameable; its "touching" notes are drawn overlaps.

**The designer on round 7 (points 2596, 2597):** the tool on the sign is picked; the samples accepted; moodlets, Blood Moon's group and settings wait; the factions' symbols must match our data; the personality and mood concepts first in words.

**Round 8 (2026-12-26, $0.16, three sheets, `jobs-f.txt`):** `f-0` to `f-2`: the nine emblems (`FAC` in `prompts.py`), the injured arm again, a second lantern and a pair of tusks as spares. `concepts.txt`: 28 personality and mood icons in words, each with a second choice; new pictures where v5's would pass for another icon (teacup = Tea, sack of coins = Income, snail = Slowed, dynamite = Bombs, scales = trade). E-0673 lists "the nine marks" to draw too: these are they. Three missed their colours and were redrawn (`f-3`, $0.05): the Jarldom on slate grey as `factions.ts` says (its v5 wax is bluer, only to tell three grey waxes apart), the Empire's lantern black, the Throne's chest wood and gold; the arm again, with a clean end. Haiku: all nine now carry their seal's symbol; the Horde's tusk may point another way than on the seal.

**The designer on the concepts (point 2600):** 18 agreed (Cruel as thorns, Deceitful a snake, Greedy a coin bag); Calm, Humble, Proud, Patient, Gregarious, Quiet, Kind, Zealous, Temperate, Diligent refused, three plainer choices each on the page. Since Greedy is the coin bag, Income and Wages need another picture (a coin with an arrow), and the quest mod Thorns another than a bramble.

**Then (point 2604):** seven of the ten agreed, most of them the earlier ideas; Calm, Humble, Quiet left.

**Round 9 (2026-12-26, $0.38, seven sheets, `jobs-p.txt`):** the 28 personality and mood icons from `concepts.txt`, the pilot ("but yes lets draw the personality ones first as pilot"). First tab of the page: each beside its opposite, at 128, 48, 32 and 24 px on paper and on dark.

Haiku on round 9: no drawing faults, one style; Temperate can read as a red bell and Craven as a crowing rooster; Calm, Humble, Chaste and Cruel lose detail at 24 to 32 px. The designer, told so: "all of them good, no redraws required" (point 2608).

**Round 10 (2026-12-26, $1.66, 31 sheets, `jobs-q.txt`):** the whole table in words, then four of each group, the harder ones first; buildings on the hanging sign, tiles as square woodcuts. Same meaning, same drawing (an attack that stuns shows the Stunned mark). Kept apart on purpose: touched mods are swords, skinned mods shields; elements in an open hand are fighting styles, bare ones damage types, in a jar goods.
Haiku (it had seen the names, so not blind): 93 of 124 no remark, 17 unsure, 14 hardly say their name. Drawn faults: Herculean ends in a flat cut at the waist, Leg in a flat cut below the knee, Control's reins run off. Weak signs: Hex-skinned (a sigil), Recruit (a cultist), Unknowns (a ghost), Kin found (a broken thing), Risky star raise (failed), Leeching (a worm), Mostly captives (cargo), Super lean (a chess piece), Embassy (war banners), Soldier (music), Iron 2 (a bread oven). Nobody looks under age.

**The designer on round 10 (points 2611, 2612):** a sign for each family of buildings; notes on Roguery (brewing), Elf (no ring), Soldier (no drum), Discipline (iron restraints), Control (chains), the tabs Captive buildings (a cage) and Quest buildings (a notice board), Married (= Wedding).

**Round 11 (2026-12-26, $0.75, 14 sheets, `jobs-u*.txt`, `jobs-r*.txt`):** `u-*` the six family signs (the pale log slice of `u-gat` was too like the Workshops' board when small: `u-gat2` is green; the Embassy's blue flag was lost on blue: now white and red), `r-*` the ideas for each note, and Leg, Herculean and Control redrawn (they came out cut off; Control was then replaced).

**Round 12 (2026-12-26, $9.12, 170 sheets, `rest.py`, `jobs-z.txt`):** all the rest, ten calls at a time, 12 minutes, no refusal. A sheet mixes the groups, so its four are unlike one another. Code found no empty or joined cell.
Haiku on the 671 new ones (contact sheets, `raw/contact/`): eight at fault: three faces that may look under age (Someone joins, Everyone, Wanted by a side quest), Tough and On a quest cut off flat, a tub for a cup, a stray mark by Keen, and Tall's neck ends straight (left, as other head icons).

**Round 13 ($0.11, `r-fix0`, `r-fix1`):** those and Leg redrawn (Tall not), people now said to be bearded or of forty; put in `rest.py` as `FIX`. Haiku: all adults now; the Leg's bandage still ends flat, and the road of On a quest can pass for a river.

**The designer on all 902 (points 2617, 2618):** fourteen icons to change, and buildings as plain icons with the signs drawn apart.

**Round 14 (2026-12-26, $1.18, 22 sheets, `jobs-n.txt`):** `n-0` to `n-4` the changed icons, with a second idea for Mana, Strength and Elf (tab To pick); `n-t` four tiles whose goods changed; `b-00` to `b-13` the 53 buildings without a sign; `sg-0`, `sg-1` the six empty signs and two spares. `signs.py` finds each board's face, sets the icon as large as fits inside it, and on the coloured boards gives it a thin line of paper so any colour stands out.
Haiku: mana reads as magic fire, glassware as water glasses, the liqueur as liquor, the elf as a grown elf, nobody under age, all eight signs blank; the new Strength arm only fairly muscular and badly cut off.

**Round 15 ($0.05, `r-str`):** four huge arms, the first in use. `signs.py` first took the rod, the fringe and the bark for the board (icons ran over them); it now finds the painted face by its colour.

**Round 16 ($0.11, `sg-2`, `sg-3`; point 2620):** the coloured faces made the icons hard to see, so every sign has a pale face like the Workshops' and the family's colour in a thick border (Captives: black iron frame). A third spare, teal and six-sided. The borders shrink the face, so tips may now run a little over the border: the icons are as big as before (Prestige) to a quarter bigger (Morale). `signs.py` writes both: `on-NAME` pale, in use; `was-NAME` coloured, for the page's tab "Signs, before and new". The designer: "yes looks good" (point 2624).
Haiku on the pairs: easier to see on the pale board when large, about equal at 40 px except Gatherers (better); families still told apart at 40 px; signs blank, no fault. Laundry (cream shirts on cream) and Captive Classroom (faint chalk) weak.

**Round 17 (Codex, no cost, `r-pal`, 78 s):** those two redrawn: a red and a blue shirt, a slate with thick chalk strokes; a second idea of each in cells 2 and 3. The Codex tool gives 1254 x 1254 with real transparency; `all.py`'s cutter takes it as it is.

**The nine factions' marks again, in their final colours (2026-12-26, D-1103 point 2692; job `emblems-job.md` in E-0673; size and way agreed by the designer: four a sheet, 1254 px, Codex).** `marks.py`: the words, the two-tone sheets `m-0` to `m-2`, `cut` maps the two inks to the exact colours and lays the same mark on a disc of the cloth colour; `marks-page.py OUT`, `marks-look.cjs OUT`. Page: https://claude.ai/artifact/KWH9cA1gjRZjmoqrGWcrNA. **All nine accepted (point 2700) and in the icon set:** `raw/cut/fac-emblem-KEY.webp` and `raw/cut/fac-mark-KEY.webp` (384 px, `-r` with a paper rim), named in `where.json` through `rest.py`; 512 px lossless in `raw/marks/`. The Icons page shows both groups. `m-2` holds a second fang, chest and lantern as spares. `where.json` had Strength's older drawing (`n-4-1`); it now names the one on the page (`r-str-0`).

**Replaced the same day (D-1103 point 2707): the marks keep all their colours** (golden lion, black lantern). E-0673 `marks.py` lifts them off the first round emblems onto the final cloth colours; `where.json` points at them (`raw/cut/fac-mark-KEY-full`, `fac-emblem-KEY-full`, marks padded to a square). The one-colour ones stay in `raw/cut` without `-full`. Stand-ins only.

**Drawn in full colour and accepted (D-1103 points 2709, 2714; four sheets of four, 1254 px, Codex, no cost).** `marks_full.py`: `prompts`, `cut`, `final` (the accepted ones into `raw/cut/fac-{mark,emblem}-KEY-full.webp`, 384 px, `-r` with a paper rim; `FINAL` says which drawing each faction flies; 512 px lossless `raw/marks/full-*`). `mc-0`, `mc-1`: the marks; `mc-orc`: four ideas for the orcs, one tusk picked; `mc-2`: lantern, leaf and key again, with the first emblem sheets `f-0`, `f-1` as reference pictures and their style words, since "bold and simple for a flag" had come out plainer than the first ones, and a red-lit lantern vanished on crimson. Page: `marks_full_page.py OUT`, https://claude.ai/artifact/KWH9cA1gjRZjmoqrGWcrNA. The page "Icons on paper" shows them.

**Five marks replaced (2026-12-28, D-1103 point 3550):** Empire, Tribes, Woods, Throne and Horde fly E-0725's drawings (`NEW` in `marks_full.py`; `python3 marks_full.py final`); E-0673 `marks.py` copied them for the Embassy. Its concept pictures in `docs/img` show them since point 3672.

**The points icon is a gold star now (2026-12-27, D-1103 points 3088, 3090; E-0701):** `raw/cut/points-star.webp`, in `where.json` by hand (`rest.py` would put the old wooden figure back).

**The two orbs for relics, accepted (2026-12-28, D-1103 points 3272, 3279; Codex, no cost, one sheet, 79 s):** `orb-0`, two ideas each, `icons4` word for word. In use: `orb-0-0` reroll, a blue orb with two white arrows, `orb-0-1` exalt, a golden orb with a white plus; both in `table.txt`, `rest.py` and `where.json`. Spares: `orb-0-2` a die in the blue orb, `orb-0-3` golden rays. Haiku, beside five other item icons (`orbs-look.py`): whole, the same hand, a pair, clear at 32 px; the first sample (`k-6-1`, an orb on a stand) reads worse when small.

## The missing icons (2026-12-28, D-1103 point 3562; FT-151, FT-168, FT-166, FT-129): all 150 drawn and accepted (point 3590)

`missing.py POINT` holds the whole table, 150 rows (102 items by half star, 16 bodies, 32 small ones), and writes `missing.json`, `missing-sheets.json`, the prompts (`icons4` word for word) and two job lists: `jobs-m-pilot.txt` (9 sheets, drawn) and `jobs-m.txt` (28 sheets, waiting). Page: the first tab of "Icons on paper", the rest of the table in words.

- **One ladder for every item, Claude's:** the kind keeps its accepted sign; the better, the richer: worn, plain, rope or straw, dark red copper, silver, gold, wings, wings on a sunburst.
- **Shared, not drawn:** A friend is gone = Someone leaves; Outlaw = the Bandit's; Traveler = the Wanderer's; settings are words only (E-0703); a faction in debt or at war has icons already.
- **To go on after the yes:** `approved` in `art-table.json`, `xargs -P 5 -I{} bash draw-codex.sh {} < jobs-m.txt`, `python3 missing-look.py raw/look/missing z`, a Haiku look, `python3 all.py OUT`. When accepted: names into `table.txt`, `rest.py` and `where.json`.
- **Learned from three rounds (the first takes are in `raw/pics/first`, `second`, `third`):** a step that is only a colour of trim, small wings or a rope of the same colour is lost at 32 px; a step needs its own shape or a strong colour. "Tiny" and "small" do nothing, since every icon is cut to fill its square. Pale wings vanish on paper.
- **Beefy and Burly drawn apart (point 3564):** two big bellied men with the same bare chest looked the same; bald and flexing against shaggy, bearded and in fur. The first take of that sheet: `raw/pics/fourth`.
- **Voluptuous drawn alone (point 3568):** the old one looked like Thick. Sheet `m-vol`, four takes with a small waist named in the words; the third is in use (Haiku: the strongest hourglass, least like Curvy and Thick). The other 111 wait: "not yet lets finish this first".
- **Mature woman (point 3571):** sheet `m-mat`, four takes, the first in use (clearest at 32 px, a pair with the man).
- **Toned and Muscular women (point 3574):** sheets `m-ton` and `m-mus`, four takes each, the first of each in use. Athletic is gone; its old drawing stays unused in `m-a06`.
- **Plump and Thick (point 3577):** the yellow dress is Plump; Thick is new, sheet `m-thi`, the first of four. `m-plu` (four more for Plump) is spare. The words follow the draft of the body types' document (E-0710, point 3575).
- **All drawn (point 3580):** the 28 sheets (at most 87 s each, five at a time, no cost), `m-a02` and `m-a03` again with an iron star at 2.5★ and a solid orange sun behind the wings at 5★. Haiku: every potion, star and book step told apart at 32 px; of the orbs 2★ and 3★ differ only by the frame. Five small ones drawn again (`m-y0`, `m-y1`): Fog, Blizzard and Ashfall were too pale on paper, Good riddance read as loot, Family is gone as the Experience wreath.
- **In the set (point 3590):** `where.json` holds all 150 under their group ("Items / Healing Potion 1★", "Body types / Hunk", "Moodlets / Dumped"), beside the three shared ones. `rest.py` would write `where.json` without them: do not run it. "Training for one skill" has an empty round label for that skill's icon.
- **Raise a star is the plain star,** no arrow (sheets `m-x0`, `m-x1`).

**Six gift wagons again (2026-12-29, D-1103 point 3667), accepted (point 3672):** `wagons.py prompts | cut`, sheets `wg-0`, `wg-1` (Codex, first try): Empire, Tribes, Woods, Throne and Horde with their final marks, the Jarldom on snow blue instead of dark grey; `wg-1` holds spares of the Isles and the Bazaar. Named in `where.json` by hand: `rest.py` alone writes an older list (`missing.py` adds to it after).

**The quest conditions' badges (2026-12-31, v6-todo B46; Codex, no cost, two sheets of four, 111 s):** `conditions.py prompts | cut`, sheets `cond-0`, `cond-1`, the words of `icons4`, each on a round disc of its own colour. The five that were missing, Blood Moon and Dread Fog again so that all seven match, and a second idea for the bounty (`cond-1-3`). In `where.json` as "Quest conditions / …"; shown to the designer as `raw/look/conditions.png` and accepted (point 4061). Never import `prompts.py` for one new sheet: it writes the old prompt files again.

**On vacation, Holiday Room, Mail Room (2027-01-01, D-1103 points 4154, 4167, 4168; Codex, no cost, two sheets of four):** `prompts/h-0.txt`, `h-1.txt`, the words of `icons4`. Haiku picked by what is clearest at 32 px: `h-0-0` (a striped hammock between two palms) is on vacation, `h-1-2` (a sign with a palm) the Holiday Room, `h-1-1` (a sealed letter) the Mail Room; the others are spare. In use by `v6/tools/media/names/icons.json`; not shown to the designer yet.

**The Waiting List (2 January 2027, D-1103 point 4610):** four tries on one sheet, `prompts/waiting-1.txt` (`draw-codex.sh waiting-1`); taken: the hourglass with a travelling pack, `raw/cut/waiting-1-2.webp`, in `where.json`.
