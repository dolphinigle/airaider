# E-0615 round 3 (D-1103 pt 1996): the picked layouts refined with v5's information.
#   PC  the paper, layout C: the event's mercs as sprites on its picture (v5's EventCast), each in a pose the event picks (work, leisure,
#       hurt, celebrate), Coming Up by how far off ("1w"), not gold week tags.
#   QS  quest selection: the quests small in a list at the left (scrolls past five), the map in the middle, the picked quest's card at the
#       right with v5's facts (Board.tsx Poster): difficulty and level, requester, win odds and verdict, injury chance, weak/resist and mods,
#       the route with each stop's odds, the gold and loot, the seats.
#   QB3 assignment, layout B with v5's squad panel (Board.tsx SquadPanel, SquadSlot): front slot, place bonus, packed item, Power, injuries,
#       matchups, check skills, the win ring, the gold multiplier, the work lost at home, Clear / Auto-Pick / Send; the roster sorted by fit.
# The clickable and scrollable parts are marked afterwards on a copy (annotate.py), not drawn by the model.
import os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'make-r2.py')).read())
# readers' fixes to the shared paper blocks (round 3)
EVPIC = EVPIC.replace("bundles of green herbs, their stems parallel and tied once", "bundles of green herbs, their stems wrapped in a wide band").replace("in a deep red robe and turban, bowing", "in a deep red robe and turban, bowing with one hand on his chest")
CAL = (CAL.replace("twelve small square tiles side by side", "twelve small square tiles in a row, centred and evenly spaced")
          .replace("tile 6 a blue badge with a plain blue banner", "tile 6 a blue badge with a plain blue pennant of one solid colour")
          .replace("a purple badge with a paper lantern", "a purple badge with a plain unmarked paper lantern"))
RULES = RULES.replace('every other line of small print is drawn as soft grey strokes with no letters.', 'there are no placeholder lines, grey strokes or blurred lines of fake print anywhere: a place with no quoted words stays empty.')
assert 'grey strokes or blurred' in RULES
RULES_P = RULES
FACE = FACE.replace('in a round frame with a thin brass rim', 'in a square frame with a thin brass rim and slightly rounded corners')
assert 'square frame' in FACE

SPR = ("The attached picture is a character sprite sheet from this game. Every small figure standing on a story picture or a stage is drawn in "
       "exactly that sprite style: super-deformed anime figures about 2.5 heads tall with bold dark outlines and clean cel shading, grown "
       "adults with adult faces. Take only the drawing style from it, not its characters or background.")
CAST = ("The cast, as the game shows it: the mercs a story touched stand straight on the bottom-left of its picture as small sprites, with no "
        "box around them, each lightly outlined in white with a soft shadow at its feet. Each appears in the pose the event picks for it. Only "
        "the two mercs of the lead story carry a first name, in small white letters with a dark outline under them; no other sprite has a name.")

PC = paper("C, the classic broadsheet, refined", f"""{SPR}

{CAST}

1. The masthead across the top 12%: "The Week's Paper" centred in a very large bold classic serif between two thin double ink rules; {PLAQUE} at the right end of the rule.
2. Under it, across the full width, from 13% to 21% of the height: {CAL}
3. Three columns under the calendar, from 23% to 100% of the height, fine ink rules between them.
The left column, from 2% to 25% of the width: a box headed "In the Company" holding two short notices, each a small sprite of an adult merc in its pose beside one short line of text: a stocky bearded dwarf sitting on a barrel with a mug, at leisure, "Borin took the week off."; a lean grown elf woman in her thirties standing with one arm in a white sling, in her hurt pose, "Lira hurt her arm in training." Under it, three small news items stacked, each a small 3:2 picture with its cast standing on its bottom-left and its two-word title beside it in bold sans-serif: a moonlit smooth stone wall with no openings, two adult sprites sitting side by side at leisure (a dark-haired human man and an auburn-haired human woman) with a small pink heart floating over them, "New Lovers"; a stone smithy with a big new forge glowing, a red-scaled dragonkin smith sprite in his work pose hammering at the anvil, "Smithy Upgraded"; a fort gate with a torn bandit hood lying in the mud, a big green orc sprite in his celebrate pose with one fist raised, "Raid Repelled". The column ends in a soft fade at the bottom, with a slim scrollbar along its right edge: more news below.
The centre column, from 27% to 73% of the width: at its top, the headline "Spice Caravan at the Gate" in large bold serif with three gold five-pointed stars. Under the headline, the event's picture across the column's whole width, in its full 3:2 shape. {EVPIC} Its cast on its bottom-left, in front of the painted people: "Hedda", a grey-haired human quartermaster woman in her fifties with a lined, shrewd face, in her work pose, writing in a ledger, a small white speech bubble over her holding a plain gold coin; and "Brakk", a broad black-bearded human man in his thirties with a broken nose, in his celebrate pose, one fist raised, a small white speech bubble over him holding three dots. Under the picture, two rows: first the story line "Traders paid us in herbs.", the two effect chips (a green chip with a bundle of green herbs with parallel stems and "129", a gold chip with a plain gold coin and "40") and a small dark oak button "Go ▸"; then a white speech bubble with a small square face of Hedda: "Herbs again? I wanted wine."
The right column, from 75% to 98% of the width: {WEEK} Then a box headed "Coming Up": four rows, each a small round cream badge in dark ink with how far off it is, a round icon and a short title: "1w", a red burning torch, "Bandit Raid" in red; "3w", a plain unmarked purple paper lantern, "Moon Festival"; "5w", a plain blue pennant of one solid colour, "Jarl's Envoy"; "7w", a grey cloud dotted with round white dots, "Winter Comes". Then, as decoration with nothing to do with the company, in the style of an old printed paper: a small unrelated news item, a tiny engraving-style picture of a huge turnip on a cart with its title "Giant Turnip Wins Fair"; then two small boxed advertisements with thin ink borders, each a tiny engraving-style picture and a short line in an old poster typeface: a round wooden bathtub with steam curling up, "Hot Baths at the Gilded Goose"; a goat's head, "Lost: one goat. Answers to Bertha." At its bottom: {BUTTON}.""")

# ------------------------------------------------------------------ quest selection: list, map, card
SKULL = "small white skull icons with no bones under them"
QS = f"""{SHOT} This is the weekly quest board: the player picks one quest a week for a squad of their mercenaries. This week holds seven quests: the War Room's five contracts and two threats the company must answer.

Two pictures are attached. The first is a quest painting from this game: it sets how a quest's place and its little figures are painted, the super-deformed anime figures about 2.5 heads tall with bold dark outlines and clean cel shading, the place richly painted behind them; take only the finish from it. The second is this game's world map; take only the map from it, with no compass rose and no place names.

The layout, three parts side by side under a slim header:
1. The header bar across the top 6%: "Quest Board" at the left on a dark oak strip, a brass chip "Week 14" at the right.

2. The quest list at the left, from 1.5% to 25% of the width and 8% to 98% of the height: a column of compact quest rows, each about 16% of the screen's height, stacked with small gaps. Each row, left to right: a coloured stripe down its left edge; a small square painted window of its place; then its title in bold serif; under the title a difficulty pill (its colour, its {SKULL}, and the level); under that a gold coin with the gold amount and one or two small loot icons; and at the row's right end a round red wax seal with the win chance in it. Five rows fit, top to bottom:
   - green stripe, a sunny forest with bandits holding clubs, "Robbers' Woods", a green pill with one skull and "Lv 6", coin "120", seal "92%";
   - blue stripe, a squat stone vault in a hillside at dusk with no graves, "The Crypt", a blue pill with two skulls and "Lv 7", coin "210", seal "74%";
   - orange stripe, snowy slopes, "Snow Wastes", an orange pill with three skulls and "Lv 8", coin "340", seal "58%", and a tiny brown-grey banner with a white fang on it; this row is the picked one: it glows warm gold;
   - orange stripe, a half-sunk mill house in a misty marsh with no wheel, "Sunken Mill", an orange pill with three skulls and "Lv 8", coin "320", seal "46%";
   - purple stripe, a red volcanic cave mouth, "Ember Lair", a purple pill with four skulls and "Lv 10", coin "800", seal "19%", and under its coin line a small straight-sided sand timer chip "3 weeks".
   Below them, the top edge of a sixth row cut off by the panel's bottom edge; a slim scrollbar along the list's right edge, its thumb covering the top two-thirds; and a soft fade at the list's bottom: more rows below.

3. The map in the middle, from 26% to 63% of the width and 8% to 98% of the height, in a dark oak frame: the world map from the second picture at full brightness, cropped to fill the tall frame, never squeezed. The company's fort as a small glowing stone keep near the map's centre; seven round brass pins at the quests' places, carrying "1", "2", "3", "4", "5", "6" and "7", pins 6 and 7 red and close to the fort; pin 3, on white snowy heights, glows, and a dotted gold route runs to it from the fort.

4. The picked quest's card at the right, from 64% to 98.5% of the width and 8% to 98% of the height, one tall parchment card, top to bottom:
   - a ribbon across the card's top in brown-grey and cream, a small white fang emblem on it and "Wolfkin Tribes": the requester;
   - the place window, a wide 2:1 painting in the first picture's finish: snowy slopes in falling snow drawn as soft round dots, three beasts side by side facing left: a dire wolf, a lynx, then a huge cave bear glowing softly; on its top-left corner the orange difficulty pill with three skulls, "Hard" and "Lv 8";
   - the title "Snow Wastes" in bold serif and, under it, the requester's words in a small italic serif: "Big beast. North woods. Hunt with us.";
   - the odds: a large round red wax seal "58%" with the word "Risky" beside it in orange, and a small red-tinted chip with a cracked red heart and "Injury 35%";
   - the foes: a green chip with a flame icon and "Weak: Fire", a red chip with a pale blue hexagon gem and "Resist: Frost", and two dark chips for the fights' mods, one with a short thorny twig and "Thorns", one with a green leaf and "Regenerating";
   - the route, a row of round stop icons joined by a dotted line, each with its odds under it: a wolf's head "88%", a brown pawprint "70%", a lynx's head "76%", a larger bear's head glowing (the boss) "61%", then a small gold chest banded horizontally;
   - one row: the reward, a gold coin "340" and two loot icons (a bundle of grey furs and a small blue crystal shard), and at its right the squad, three hollow brass circles and "3 mercs";
   - at the bottom, a large glowing brass button "Choose Squad".

{UI_STYLE}

{ILLU}

{RULES}"""

# ------------------------------------------------------------------ assignment, layout B with v5's squad panel
QB3 = f"""{SHOT} The player has picked the Snow Wastes, a hard quest the Wolfkin Tribes asked for, and is choosing its squad of three from a company of about forty mercenaries. The left panel is the briefing stage: the mercs put in the squad stand in its seats, and the panel under it shows how the squad would do.

Two pictures are attached. The first is a quest painting from this game: the place on the stage is painted in its finish; take only the finish from it. The second is a character sprite sheet from this game: every little figure on the stage is drawn in exactly that sprite style, super-deformed anime figures about 2.5 heads tall with bold dark outlines and clean cel shading, grown adults with adult faces; take only the drawing style from it, not its background. Face portraits are in the illustration finish described at the end.

The layout:
1. A slim header bar across the top 6%: a small dark oak tab "All Quests" with an arrow pointing left; then "Snow Wastes" in bold serif, an orange pill with three {SKULL}, "Hard" and "Lv 8", and a small brown-grey ribbon with a white fang and "Wolfkin Tribes".

2. The briefing stage at the left, from 2% to 60% of the width and 8% to 46% of the height, framed in dark oak: snowy slopes in falling snow drawn as soft round dots, side-on like a side-scrolling RPG. On its right, facing left: a dire wolf, a lynx and a huge cave bear glowing softly, the bear filling the stage's lower two-thirds. On its left, facing right, three seats as glowing brass rings in a row; from left to right they are seat 3, seat 2 and seat 1, seat 1 being the front, nearest the foes, with a small plain round badge over it. Seat 1 holds a red-haired Northern shieldmaiden in her thirties in mail with a plain round wooden shield with a round central boss and no bands, her hand axe held low at her side; seat 2 holds a grey-furred wolfkin hunter man in his forties with a bow and no arrow nocked; seat 3 is an empty dashed ring. Along the stage's top edge, the route as a row of small round stop icons joined by a dotted line, each with its odds: a wolf's head "90%", a brown pawprint "82%" with a tiny face of the wolfkin under it, a lynx's head "79%", a larger bear's head "66%", a small gold chest.

3. Under the stage, from 2% to 60% of the width and 47% to 78% of the height, three equal columns in the same left-to-right order as the seats: seat 3, seat 2, seat 1. Their contents:
   - under seat 1: a face portrait of the shieldmaiden with a slim green health bar with no icon; beside it a small chip with an arrow pointing right and "10%" (her place bonus at the front); a small square item slot holding a plain round red potion flask with no label; then a row of small chips: a clenched fist and "86", a cracked red heart and "0", a green triangle pointing up (strong against these foes), a red triangle pointing down (weak to them);
   - under seat 2: the wolfkin's face portrait with a slim green health bar with no icon; a small square item slot holding a coil of rope; chips: a clenched fist and "74", a cracked red heart and "0", a green triangle pointing up, and a glowing brown pawprint chip "6";
   - under seat 3: an empty dashed square and a small grey label "Empty".

4. The summary bar at the left, from 2% to 60% of the width and 80% to 97% of the height, in a dark oak strip: a round ring gauge filled two-thirds in orange with "64%" in its middle and "Risky" beside it; a small red-tinted chip "Injury 30%"; a gold coin "340" with a small green chip, an up triangle and "10%"; a chip of what the company's work at home loses while they are away: a small anvil and a small hoe, each with a short red down triangle; and at its right end a large glowing brass "Send", with two small dark oak text-only buttons "Clear" and "Auto-Pick" stacked to its left.

5. The roster at the right, from 62% to 98% of the width and 8% to 97% of the height: a header with three sort chips (a clenched fist, a green triangle, a small hammer) and four round class filter icons (a shield, a bow with no arrow, a flame for magic, a green leaf for healing); then a list of ten rows, each a horizontal strip: a square face portrait, the merc's first name in bold sans-serif, a level chip, a small class icon, a short gold power bar, a green or grey triangle for how well the merc matches these foes, and at the row's right end the icon of the job the merc would leave (an anvil, a hoe, a cooking pot) or a small bed for an idle one. The top two rows are the shieldmaiden and the wolfkin, dimmed, with brass "1" and "2" badges; the third row, a catfolk huntress in her late twenties with a grown woman's face and cat ears, glows gold as the pointer rests on it; the seventh row is greyed with a small cracked red heart badge. The rows' names and level chips, top to bottom: "Sigrid" "Lv 9", "Rusk" "Lv 8", "Mira" "Lv 8", "Torv" "Lv 7", "Ama" "Lv 8", "Kell" "Lv 6", "Bram" "Lv 7", "Nia" "Lv 9", "Garrow" "Lv 5", "Hesk" "Lv 7". A slim scrollbar on the list's right edge, its thumb a quarter of its track.

Each merc in the roster is a different grown adult of a fantasy company: men and women of many races (humans of many skin tones, elves, orcs, dwarves, wolfkin men with wolf heads, catfolk women with human faces and cat ears, dragonkin men with dragon heads), in their twenties to fifties.

{UI_STYLE}

{ILLU}

{FACE}

{RULES}"""

PC = PC.replace('Layout C, the classic broadsheet, refined.\n\n', '')
for k, v in dict(PC=PC, QS=QS, QB3=QB3).items():
    open(os.path.join(here, 'prompts', f'{k}.txt'), 'w').write(v + "\n")
    print(k, len(v.split()), 'words', v.count('"') // 2, 'quoted')
