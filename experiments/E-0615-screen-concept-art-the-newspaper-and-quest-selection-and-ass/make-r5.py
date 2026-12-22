# E-0615 round 5 (D-1103 pt 2007).
#   PE   the paper: every picture fills its frame edge to edge, its title over it in white with a dark border; the left column is minor
#        news as picture tiles (like New Lovers; a click opens the large picture with its text, PP1); no markers.
#   QC5  quest selection: round 4's poster grid in three columns (six fit, a seventh scrolls); the map shows each quest as a point with a
#        line to a small tag of its card, XCOM-like, not numbered pins.
#   SQ5  assignment: quest tabs to switch quest (v5's QuestTab); the picked quest's card at the left; the unit selector at the right with
#        icon filters that toggle on their own (mercs, thralls, idle, hurt, can level, classes) and a sort menu with every skill.
import os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'make-r4.py')).read())

TITLE_OVER = "its title over the picture's top-left in white letters with a dark outline"
PE = f"""{SHOT} {PAPER}

{SPR}

The cast, as the game shows it: when a story is about the company's own people, the mercs it touched appear on the bottom-left of its picture as small sprites, each lightly outlined in white with a soft shadow at its feet, in the pose the story picks; a story not about them has no cast. No sprite carries a name label.

Every picture on this page fills its frame edge to edge, with no margin inside the frame, and carries {TITLE_OVER}.

The layout:
1. The masthead across the top 12%: "The Week's Paper" centred in a very large bold classic serif between two thin double ink rules; {PLAQUE} at the right end of the lower rule.
2. Under it, across the full width, from 13% to 22% of the height: {CAL4}
3. Three columns under the calendar, from 24% to 100% of the height, fine ink rules between them.
The left column, from 2% to 25% of the width: the heading "News", then the week's minor news as a grid of picture tiles, two across and four rows deep, each tile a small 3:2 painting filling the tile, its title over it in white letters with a dark outline, the fourth row cut off by a soft fade at the column's bottom and a slim scrollbar on its right edge: more below. The tiles, left to right, top to bottom:
   - "New Lovers": a moonlit smooth stone wall with no openings; its cast, a dark-haired human man and an auburn-haired human woman in their thirties sitting side by side at leisure, a small pink heart over them;
   - "A Day Off": a warm tavern corner; its cast, a stocky bearded dwarf sitting on a barrel with a mug, at leisure;
   - "Training Mishap": a dusty training yard with straw targets with no arrows; its cast, a tall grown elf woman in her thirties with one arm in a plain white sling, in her hurt pose;
   - "Smithy Upgraded": a stone smithy with plain walls and no windows, a big new forge glowing with round embers; its cast, a red-scaled dragonkin smith in his work pose at the anvil;
   - "Raid Repelled": a fort gate of plain upright planks with no braces, a torn bandit hood in the mud; its cast, a big green orc in his celebrate pose, one fist raised;
   - "Wolves Seen": a misty forest edge at dusk, a few pairs of glowing wolf eyes; no cast;
   - "Market Day": a busy little town market under striped awnings, townsfolk at the stalls; no cast;
   - "Well Repaired": a round stone well in a farmyard with a new wooden roof; no cast.
The centre column, from 27% to 73% of the width: at its top, the week's lead story: its picture across the column's whole width, filling its frame edge to edge in a 3:2 shape, its title "Spice Caravan at the Gate" over the picture's top-left in large bold white serif letters with a dark outline, three gold five-pointed stars after it. {EVPIC.replace(' shown whole and uncropped inside a thin dark ink border', ' filling its frame')} This story is not about the company's own people, so its picture has no cast. Under the picture, two rows: first the story line "Traders paid us in herbs." and the two effect chips (a green chip with a bundle of green herbs with parallel stems and "129", a gold chip with a plain gold coin and "40"); then the small square face portrait of a merc, a grey-haired human quartermaster woman in her fifties with a lined, shrewd face, with a white speech bubble beside it: "Herbs again? I wanted wine."
The right column, from 75% to 98% of the width: {WEEK} Then a box headed "Coming Up": four rows, each a small round cream badge in dark ink with how far off it is, a round icon and a short title: "1w", a red burning torch, "Bandit Raid" in red; "2w", a grey cloud dotted with round white dots, "Winter Comes"; "3w", a plain unmarked purple paper lantern, "Moon Festival"; "5w", a plain blue pennant of one solid colour, "Jarl's Envoy". Then, filling the column's spare space, as decoration with nothing to do with the company: a small unrelated news item, a tiny engraving-style picture of a huge turnip on a cart with its title "Giant Turnip Wins Fair"; and one small boxed advertisement with a thin ink border, a tiny engraving-style picture of a round wooden bathtub with steam curling up and "Hot Baths at the Goose". At its bottom: {BUTTON}.

{UI_STYLE_P}

{ILLU}

{FACE}

{RULES}"""

# ------------------------------------------------------------------ quest selection: three columns, points and lines
POSTER = ("Each poster is a parchment card with a dark oak frame, top to bottom: its faction banner across its top (or the grey \"Company "
          "work\" chip, or, for a quest with neither, its timer chip); a painted 2:1 window of its place in the first picture's finish, filling "
          "its frame, its difficulty pill on the window's top-left; its name in bold serif; a row with its weak and resist icons and its mod "
          "chips; its route as a row of small round icons; a row with its seal and heart; then a row with its reward and its seats. The two "
          "threat posters have dark red flame-edged frames.")
QC5 = f"""{SHOT} This is the weekly quest board: the player picks one quest a week for a squad. Every quest's key facts can be read at a glance, without clicking.

{QREF4}

The layout:
1. A slim header bar across the top 6%: "Quest Board" at the left on a dark oak strip, a brass chip "Week 14" at the right.
2. The quests as a grid of full posters at the left, from 1.5% to 66% of the width and 8% to 100% of the height: three posters across, each about 20.5% of the screen's width and 43% of its height, with small gaps; two full rows (quests 1 to 6), and below them only the top edge of a third row (quest 7, its banner and name showing) cut off at the screen's bottom, with a slim scrollbar on the grid's right edge: the grid scrolls down for it. {POSTER} Poster 3, Snow Wastes, is the picked one: it glows warm gold, and a glowing brass button "Choose Squad" sits along its bottom edge.
3. The map at the right, from 67.5% to 98.5% of the width and 8% to 98% of the height, a tall dark oak frame: the world map from the second picture, cropped to fill the tall frame, never squeezed. The company's fort as a small glowing stone keep. Each quest is a small glowing point at its place on the map in its difficulty's colour (green, blue, orange, orange, purple, red, red), and from each point a thin straight line runs out to a small tag nearby on the map, like a mission marker: a tiny copy of its poster's painted window in a frame of its difficulty's colour, with no words. No two lines cross. Snow Wastes' point and tag glow, and a dotted gold route runs to its point from the fort.

{ROWS}

{UI_STYLE}

{ILLU}

{RULES}"""

QC5 = fix('QC5', common(QC5), QFIX)
QC5 = QC5.replace("Each seal is a round red wax seal with the win chance in it;", ODDS_NOTE + " Each seal is a round red wax seal with the win chance in it;")
assert ODDS_NOTE in QC5

# ------------------------------------------------------------------ assignment: quest tabs, the quest card, the selector
SK2 = "small white skulls alone"
SQ5 = f"""{SHOT} The player has picked the Snow Wastes, a hard quest the Wolfkin Tribes asked for, and is choosing its squad of three from a company of about forty. The screen shows every quest as a tab to switch between them, the picked quest's card, the briefing stage with the squad, and the game's own unit selector.

Two pictures are attached. The first is a quest painting from this game: the place on the stage and on the quest card is painted in its finish; take only the finish from it. The second is a character sprite sheet from this game: every little figure on the stage is drawn in exactly that sprite style, super-deformed anime figures about 2.5 heads tall with bold dark outlines and clean cel shading, grown adults with adult faces; take only the drawing style from it, not its background. Face portraits are in the illustration finish described at the end.

The layout:
1. The quest tabs, a row across the top 8% of the screen: a small dark oak tab "All Quests" with an arrow pointing left, then six small quest tabs side by side, each a parchment tab with a coloured top edge in its difficulty's colour, its {SK2} in a tiny row, its name and a small red wax seal with its win chance: "Robbers' Woods" "92%", "The Crypt" "74%", "Snow Wastes" "58%", "Sunken Mill" "46%", "Ember Lair" "19%", "Raid on the Hold" "81%". The Snow Wastes tab is raised and lit warm gold: the picked one. A click on another tab switches to it.

2. The picked quest's card at the left, from 1.5% to 23% of the width and 10% to 98% of the height, one tall parchment card with a dark oak frame, top to bottom: a brown-grey faction banner with a white fang and "Wolfkin Tribes"; a painted window of snowy slopes with snow as soft round dots, a dire wolf, a lynx and a big cave bear glowing softly, filling its frame, an orange pill on its top-left with three {SK2}, "Hard" and "Lv 8"; the name "Snow Wastes"; the requester's words in small italic serif "Big beast. North woods. Hunt with us."; a row: a flame icon with a small green triangle pointing up, a pale blue hexagon gem with a small red triangle pointing down, and two mod chips "Thorns" with a single curved thorny stem and "Regenerating" with a green leaf; the reward, a plain gold coin "340", a bundle of grey furs and a small blue crystal shard.

3. The middle, from 24% to 63% of the width:
   - the briefing stage, from 10% to 46% of the height, framed in dark oak: the same snowy slopes, side-on; on its right, facing left, a dire wolf, a lynx and a huge cave bear glowing softly; on its left, facing right, three seats as glowing brass rings in a row: from left to right seat 3 (an empty dashed ring), seat 2 holding a grey-furred wolfkin hunter man in his forties with a bow and no arrow nocked, his arrows hidden in a closed quiver, seat 1 at the front holding a red-haired Northern shieldmaiden in her thirties in mail with a plain round wooden shield with a round central boss, her hand axe held low at her side; along the stage's top edge the route as small round stop icons with their odds: a wolf's head "90%", a brown pawprint "82%" with a tiny square face of the wolfkin beside it, a lynx's head "79%", a larger bear's head "66%", a small gold chest;
   - under it, from 47% to 76% of the height, three equal columns in the seats' order: seat 3 an empty dashed square; seat 2 the wolfkin's square face with a slim green health bar, an item slot with a coil of rope, chips: a clenched fist "74", a green triangle pointing up, a glowing brown pawprint "6"; seat 1 the shieldmaiden's square face with a slim green health bar, a chip with an arrow pointing right and "10%", an item slot with a plain round red potion flask with no label, chips: a clenched fist "86", a green triangle pointing up, a red triangle pointing down;
   - the summary, from 78% to 98% of the height, a dark oak strip: a round ring gauge filled two-thirds in orange with "64%" and "Risky"; a chip with a cracked red heart and "Injury 30%"; a plain gold coin "340" with a small green chip, an up triangle and "10%"; a chip with a small anvil and a small hoe, each with a short red down triangle, and the label "Work lost"; two dark oak text buttons "Clear" and "Auto-Pick" stacked, and a large glowing brass "Send" button.

4. The unit selector at the right, from 64% to 98.5% of the width and 10% to 98% of the height, a dark oak panel, the game's own selector used on every screen:
   - its filter row: a row of round icon toggles with no words, each lit or dim on its own, any number lit at once: a small helmet (mercs), lit; an iron neck ring (thralls), dim; a bed (idle), dim; a cracked red heart (hurt), dim; an arrow pointing up (can level), dim; then the class icons, a plain round shield, a bow with no arrow, a flame, a green leaf, all dim;
   - its sort button at the row's right end, showing a brown pawprint: it is open, and under it a sort menu drops over the top of the cards: a small parchment panel holding a grid of round skill icons, seven across and three rows deep, every skill in the game, each a small painted icon with no words: a hand axe, a bow with no arrow, a flame, a glowing white orb, a green leaf, a running boot, a cooking pot, a hammer, a spool of thread with a needle, a pickaxe, a paintbrush, two clasped hands, a banner, a snarling face, an open book, an anvil, a brass key, a horseshoe, a mortar and pestle, a round glass flask, a brown pawprint; the brown pawprint is lit: the cards are sorted by that skill, highest first;
   - the cards under it, a grid four across and three rows deep, the top row partly under the open menu, a slim scrollbar at the right edge. Each card: a square face portrait filling its top, a small level pill on the face's bottom-left corner with the level number, a slim green health bar, the first name in bold sans-serif, and one fact line that, sorted by Survival, reads a small brown pawprint and that skill's level. The cards, left to right and top to bottom: "Rusk" level "8" pawprint "6", "Mira" level "8" pawprint "5", "Hesk" level "7" pawprint "5", "Nia" level "9" pawprint "4", "Torv" level "7" pawprint "4", "Sigrid" level "9" pawprint "3", "Ama" level "8" pawprint "3", "Odo" level "8" pawprint "2", "Kell" level "6" pawprint "2", "Bram" level "7" pawprint "2", "Tamsin" level "7" pawprint "1", "Garrow" level "5" pawprint "1". Rusk's and Sigrid's cards are dimmed with brass "2" and "1" badges (in the squad); Mira's card glows gold as the pointer rests on it; Bram's card is greyed with a cracked red heart at its corner.

Each merc is a different grown adult of a fantasy company: men and women of many races (humans of many skin tones, elves, orcs, dwarves, wolfkin men with wolf heads, catfolk women with human faces and cat ears, dragonkin men with dragon heads), in their twenties to fifties. Rusk is the grey wolfkin on the stage and Sigrid the red-haired shieldmaiden.

{UI_STYLE}

{ILLU}

{FACE}

{RULES}"""

exec(open(os.path.join(here, 'fix-r5.py')).read())
exec(open(os.path.join(here, 'fix-r5b.py')).read())
for k, v in dict(PE=PE, QC5=QC5, SQ5=SQ5).items():
    open(os.path.join(here, 'prompts', f'{k}.txt'), 'w').write(v + "\n")
    print(k, len(v.split()), 'words', v.count('"') // 2, 'quoted')
