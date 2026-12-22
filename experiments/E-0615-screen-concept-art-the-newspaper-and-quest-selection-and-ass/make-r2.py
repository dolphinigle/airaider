# E-0615 round 2 (D-1103 pt 1984): several layouts for each screen.
#   The paper, four layouts (NA-ND): the event picture at its real shape, 3:2 (1536x1024, scene-art.md), never cropped; the event's mercs shown
#     as their own faces apart from the picture, the picture's people being other people.
#   Quest selection, four layouts (QA-QD) for seven cards: the War Room's five (easy, medium, two hard, nightmare) and two threats.
#   Assignment, three layouts (AA-AC) for a roster of about forty mercs.
# Shared blocks (UI_STYLE, ILLU, FACE, RULES) come from make-r1.py, adjusted by the two zero-context readers' fixes (geometry checked on 1672x941).
import os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'make-r1.py')).read())

ILLU = ILLU.replace("Face portraits, icons and the newspaper's event pictures are", "Face portraits, icons and painted pictures are")
UI_STYLE = UI_STYLE.replace("the number on the right.", "the number on the right; a level chip has a small gold chevron as its icon.")
FLOAT = ("Panels float over the background, each a clean rounded card of warm cream parchment with a thin dark oak frame and a thin brass trim, "
         "a soft shadow under it.")
assert FLOAT in UI_STYLE
UI_STYLE_P = UI_STYLE.replace(FLOAT, "Here every panel is a box printed on the newsprint, edged with a thin dark ink rule and a thin brass trim.")
RULES_P = RULES[:RULES.index(' The little super-deformed')]
ELEM = ("a plain round gold sun disc with no rays, a small green triangle pointing up beside it, and a pale blue hexagon gem, a small red "
        "triangle pointing down beside it")

SHOT = "A screenshot of the full game screen, 16:9, of a fantasy mercenary company management game."

# ------------------------------------------------------------------ the paper
PAPER = ("This is the week's paper, the newspaper that opens by itself as each week begins: what happened to the company, and what is coming. "
         "It is set out as printed newsprint: warm cream paper with fine dark ink rules, a faint paper grain.")
EVPIC = ("The event's picture is a painting in the illustration finish with a fixed 3:2 shape, one and a half times as wide as it is tall, shown "
         "whole and uncropped inside a thin dark ink border. It shows the event's scene with its own people, who are not the company's mercs: "
         "a southern spice caravan arrived at a stone fort's gate of plain upright planks with no braces and no windows, on an autumn afternoon; "
         "two laden camels with striped saddle blankets and bundles of green herbs, their stems parallel and tied once; a slim white-bearded "
         "caravan master in his sixties in a deep red robe and turban, bowing; a clean-shaven caravan guard in his thirties in a sand-coloured "
         "coat holding the lead camel; golden low sun, long shadows, falling leaves.")
EVTEXT = ("the headline \"Spice Caravan at the Gate\" in large bold serif with three gold five-pointed stars; the story line \"Traders paid us in "
          "herbs.\"; and a row of effect chips: a green chip with a bundle of green herbs with parallel stems and \"129\", a gold chip with a "
          "plain gold coin and \"40\".")
WHO = ("The mercs the event touched, shown apart from the picture as a row of two face portraits, each in its round brass frame: a grey-haired "
       "human quartermaster woman in her fifties with a lined, shrewd face, and a broad black-bearded human man in his thirties with a scar "
       "across his cheek. Neither appears in the picture.")
COMMENT = "A merc's comment: the quartermaster's face portrait with a white speech bubble pointing at her: \"Herbs again? I wanted wine.\""
WEEK = ("A box headed \"This Week\": three rows, each a round painted icon, a short label and a small triangle at the right: a smooth wooden "
        "bowl of red apples, \"Harvest Fair\", a green triangle pointing up; a blue icicle, \"Cold Snap\", a red triangle pointing down; an "
        "iron ingot, \"Iron Scarce\", a red triangle pointing down.")
COMING = ("A box headed \"Coming Up\": four rows, each a small brass week tag, a round icon and a short title: \"W15\", a red burning torch, "
          "\"Bandit Raid\" in red; \"W17\", a purple paper lantern, \"Moon Festival\"; \"W19\", a plain blue banner with no emblem, \"Jarl's "
          "Envoy\"; \"W21\", a grey cloud dotted with round white dots, \"Winter Comes\".")
CAL = ("The calendar: twelve small square tiles side by side, the coming twelve weeks, each a tiny painted landscape of its season with no "
       "numbers on it, the first seven in autumn oranges and golds, the last five covered in smooth white snow drifts; the first tile, this "
       "week, has a bright brass border; tile 2 carries a small red badge with a burning torch, tile 4 a purple badge with a paper lantern, "
       "tile 6 a blue badge with a plain blue banner, tile 8 a white badge with a grey cloud dotted with round white dots.")
NEWS_PICS = ("two lined adult faces with a small pink heart, \"New Lovers\"; a lone anvil with a warm orange glow, \"Smithy Upgraded\"; a torn "
             "bandit hood on the ground, \"Raid Repelled\"")
MAST = "the masthead \"The Week's Paper\" in a large bold classic serif, dark brown ink"
PLAQUE = "a small brass plaque \"Week 14\""
BUTTON = "a rounded brass button \"To the Hold\" with a small arrow pointing right"

def paper(name, layout):
    return f"""{SHOT} {PAPER}

Layout {name}.

{layout}

{UI_STYLE_P}

{ILLU}

{FACE}

{RULES_P}"""

NA = paper("A, the split front page: the lead story's picture and its words side by side", f"""Top to bottom:
1. A slim band across the top 8%: {MAST} at the left, {PLAQUE} at the right.
2. Under it, across the full width, from 9% to 19% of the height: {CAL}
3. The lead story, from 20% to 74% of the height: at the left, from 2% to 47% of the width, the event's picture in its full 3:2 shape. {EVPIC} At the right, from 49% to 98% of the width, beside the picture, the story's words in a column: {EVTEXT} Under them: {WHO} Under them: {COMMENT}
4. The bottom band, from 76% to 91% of the height, split in three side by side: at the left, three small news items side by side, each a small 3:2 picture with a two-word title under it in bold sans-serif: {NEWS_PICS}. In the middle: {WEEK} At the right: {COMING}
5. Under the bottom band, at the bottom right corner, from 92% to 99% of the height: {BUTTON}.""")

NB = paper("B, the picture first: the lead picture fills the screen's height", f"""1. A slim dark oak bar across the top 6%: the masthead "The Week's Paper" in cream and gold letters at the left, {PLAQUE} at the right.
2. The lead picture, from the left edge, from 7% to 100% of the height, in its full 3:2 shape, so it is about 79% of the screen's width wide. {EVPIC} Under its bottom third lies a soft dark gradient band, laid over the painting's ground only, and on it, in cream and gold letters, {EVTEXT} Nothing else lies over the painting.
3. A newsprint sidebar at the right, from 80% to 100% of the width, from 7% to 100% of the height, top to bottom: {WHO} Then {COMMENT} Then {WEEK} Then {COMING} Then the next weeks as a short strip of five small season tiles, three autumn and two snow, the first with a brass border. At its bottom: {BUTTON}.""")

NC = paper("C, the classic broadsheet: three columns", f"""1. The masthead across the top 12%: "The Week's Paper" centred in a very large bold classic serif between two thin double ink rules; {PLAQUE} at the right end of the rule.
2. Under it, across the full width, from 13% to 21% of the height: {CAL}
3. Three columns under the calendar, from 23% to 100% of the height, fine ink rules between them.
The left column, from 2% to 25% of the width: a box headed "In the Company" holding two short notices, each a small face portrait of an adult merc with two lines of soft grey strokes beside it; under it three small news items stacked, each a small 3:2 picture with its two-word title beside it in bold sans-serif: {NEWS_PICS}.
The centre column, from 27% to 73% of the width: at its top, the headline "Spice Caravan at the Gate" in large bold serif with three gold five-pointed stars. Under the headline, the event's picture across the column's whole width, in its full 3:2 shape. {EVPIC} Under the picture, one row: at its left the story line "Traders paid us in herbs." and the two effect chips (a green chip with a bundle of green herbs with parallel stems and "129", a gold chip with a plain gold coin and "40"); at its right the mercs the event touched, two face portraits in round brass frames, a grey-haired human quartermaster woman in her fifties with a lined, shrewd face and a broad black-bearded human man in his thirties with a scar across his cheek, neither of them in the picture, and beside them a white speech bubble from the quartermaster: "Herbs again? I wanted wine."
The right column, from 75% to 98% of the width: {WEEK} Then {COMING} At its bottom: {BUTTON}.""")

ND = paper("D, a busy week: several stories, each sized by its stars", f"""This week holds three events with pictures, and the more stars a story has, the bigger it is printed.
1. A slim band across the top 8%: {MAST} at the left, {PLAQUE} at the right.
2. Under it, across the full width, from 9% to 18% of the height: {CAL}
3. The stories, from 19% to 100% of the height:
- The biggest, the three-star lead, at the left from 2% to 46% of the width: its picture across that width, in its full 3:2 shape. {EVPIC} Under it, {EVTEXT} Then {WHO}
- Two two-star stories stacked in a middle column from 48% to 72% of the width. Each has a smaller picture of its own, about 21% of the screen's width, in its full 3:2 shape; under it one line with its title and two gold stars; then its chip and one small face portrait of the merc it touched, side by side. The first, "Wolves in the Barley": a painting of grey wolves slinking through a golden barley field at dusk, chased by a grown farmhand in his forties with a pitchfork; its chip a red chip with a single upright stalk of barley and "30"; its merc a lean human huntress in her thirties, who is not in the painting. The second, "Smithy Upgraded": a painting of a busy stone smithy with a big new forge glowing, each tool hanging alone on its own peg, a grown human apprentice smith in his twenties at the anvil; its merc a red-scaled dragonkin smith with a dragon's head, who is not in the painting.
- A right column from 74% to 98% of the width: {COMING} Then a box headed "In the Company" holding three one-star notices, each a small face portrait of an adult merc with one line of soft grey strokes. At its bottom: {BUTTON}.""")

# ------------------------------------------------------------------ quest selection, seven cards
QSHOT = ("This is the weekly quest board: the player picks one quest a week for a squad of their mercenaries. This week holds seven cards: the War "
         "Room's five contracts and two threats the company must answer.")
QREF = ("Two pictures are attached. The first is a quest painting from this game: it sets how a quest's place and its little figures are painted, "
        "the super-deformed anime figures about 2.5 heads tall with bold dark outlines and clean cel shading, the place richly painted behind "
        "them; take only the finish from it. The second is this game's world map; take only the map from it, with no compass rose, its place "
        "names drawn as soft grey strokes.")
CRYPT = ("a flat-roofed stone tomb among rounded headstones at dusk, the tomb and the stones plain and uncarved, skeleton warriors with rusty "
         "round shields and short spears")
CARDS = ("The seven cards. Each has a small painted window onto its place in the first picture's finish: its land, its foes in a short line, the "
         "strongest glowing softly. The five contracts each also carry a coloured difficulty ribbon, the quest's name in bold serif, a level chip "
         "and its gold stars; the two threat cards carry only their name and an hourglass chip. In order:\n"
         "1. green ribbon \"Easy\", \"Robbers' Woods\", \"Lv 6\", two stars: a sunny forest with a palisade of upright logs with no crossbeams, three ragged bandits with clubs;\n"
         f"2. blue ribbon \"Medium\", \"The Crypt\", \"Lv 7\", three stars: {CRYPT};\n"
         "3. orange ribbon \"Hard\", \"Snow Wastes\", \"Lv 8\", four stars, a small blue pennant with no marks on its ribbon: snowy slopes, a dire wolf, a lynx, a big cave bear;\n"
         "4. orange ribbon \"Hard\", \"Sunken Mill\", \"Lv 8\", four stars: a flooded watermill in a misty marsh, frog-like swamp creatures with spears;\n"
         "5. deep purple ribbon \"Nightmare\", \"Ember Lair\", \"Lv 10\", five stars, an hourglass chip \"3 weeks left\": a red volcanic cave mouth, horned lava imps, a great black drake;\n"
         "6. a dark red threat card with a red flame-edged frame, \"Raid on the Hold\", an hourglass chip \"2 weeks\": the company's stone fort at night, the torches of a bandit war band at its walls;\n"
         "7. a dark red threat card with a red flame-edged frame, \"Thrall Escape\", an hourglass chip \"1 week\": a broken iron chain lying on a muddy forest path, footprints leading away.\n"
         "Rewards are small icons with no numbers: a coin pile sized by the reward, a gem, a chest.")
HOVER = "Card 2, The Crypt, is the one the pointer rests on: its frame glows warm gold and it is brighter than the others."

def qsel(name, layout):
    return f"""{SHOT} {QSHOT}

{QREF}

Layout {name}.

{layout}

{CARDS}

{HOVER}

{UI_STYLE}

{ILLU}

{RULES}"""

QA = qsel("A, a row of posters over the map", """The world map from the second picture fills the screen behind the panels, dimmed to half its brightness with a dark navy vignette at the edges.
1. A slim header bar across the top 6%: "Quest Board" at the left on a dark oak strip, a brass chip "Week 14" at the right.
2. The seven cards as tall parchment posters side by side in one row from 8% to 62% of the height, each about 12.5% of the screen's width, with 1% gaps and 3% margins at the screen's sides, the two threat cards at the right end of the row. Each poster's upper half is its painted window, its lower half its name, ribbon, level, stars and reward icons (the threat cards: name and hourglass).
3. Below, from 64% to 100% of the height, the map band, undimmed. Along the top of this band, seven round brass pins in a row, left to right, each straight under its own poster, carrying "1" to "7"; pins 6 and 7 are red. A thin faint line drops straight down from each poster to its pin. Lower in the band, below all the pins, the company's fort as a small glowing stone keep in the band's right third, and card 2's route: a dotted gold path running from the fort up to pin 2, crossing no drop line.""")

QB = qsel("B, the quests pinned on the map", f"""The world map from the second picture fills the whole screen at full brightness, the main view.
1. A slim header bar across the top 6%: "Quest Board" at the left, "Week 14" at the right.
2. On the map, kept within 2% to 72% of the screen's width: the company's fort as a glowing stone keep icon near the map's centre. Each of the seven quests is a compact card standing on the map beside its own round brass pin at its place, a short leader line from the card's corner to the pin: card 1 in green forest to the fort's lower left, card 2 among grey hills to the south, card 3 on white heights to the north, card 4 in a marsh to the west, card 5 on a red volcanic rim to the east, just left of the detail panel; the two threat cards stand just above and just below the fort, their pins red. Each compact card is about 11% of the screen's width: its small window on top, then its ribbon, name, level and stars (the threat cards: name and hourglass). No two cards overlap and no lines cross.
3. Card 2's route is lit: a dotted gold path from the fort to its pin.
4. A detail panel at the right, from 74% to 98% of the width and 8% to 96% of the height, showing the hovered quest, The Crypt, large: its window as a wide painting, its name, ribbon, level and stars, its foes' two element icons ({ELEM}), its reward icons, and at the bottom a large brass button "Choose Squad".""")

QC = qsel("C, a list and the picked quest large", f"""The world map from the second picture lies behind, dimmed, showing only as a thin margin.
1. A slim header bar across the top 6%: "Quest Board" at the left, "Week 14" at the right.
2. A list panel at the left, from 2% to 36% of the width and 8% to 97% of the height: the seven cards as seven horizontal rows stacked top to bottom. Each row, left to right: a coloured stripe down the row's far left edge (green, blue, orange, orange, purple, red, red), a small painted window of its place (3:2), then its ribbon chip, name, level and stars (the threat rows: name and hourglass), and its reward icons at the right end. Row 2 is the hovered one, highlighted with the warm gold glow.
3. The picked quest large, at the right, from 38% to 98% of the width and 8% to 97% of the height. Across its top half, The Crypt's window as a wide painting in the first picture's finish: {CRYPT}, and a tall skeleton knight with a plain leaf-bladed spear, glowing pale green. Under the painting, in rows: the name, ribbon, level and stars; the route as five round node icons joined by a dotted line (a red badge with a single hand axe, a blue badge with an open eye, a green badge with a small round dome tent, a red badge with a single hand axe, a larger purple badge with a horned helmet, then a small gold chest); the foes' elements ({ELEM}) and the reward icons; and at the bottom a small inset of the map with its pin and route at the left and a large brass button "Choose Squad" at the right.""")

QD = qsel("D, the war table", """The screen is the company's war room table seen straight from above: a big dark oak table, the world map from the second picture spread on it as a parchment chart in the middle, from 22% to 78% of the width and 12% to 72% of the height, lit by a warm lamp glow; a brass spyglass and an inkwell on the table.
1. "Quest Board" and "Week 14" on a small brass plate at the top centre of the table, above the map.
2. The seven cards as parchment contract sheets laid straight on the table around the map, not tilted: two in a left column (from 1% to 20% of the width), two in a right column (from 80% to 99%), and three along the bottom edge under the map (from 75% to 99% of the height), the two threat cards among the bottom three at the right. Each sheet shows its window, ribbon, name, level and stars (the threat cards: name and hourglass). A red string runs from each sheet to its brass pin on the map; no two strings cross, and no string crosses the gold route. The fort is a small carved wooden keep piece on the map near its centre.
3. Card 2, The Crypt, is lifted slightly off the table, glowing, its string lit gold, its route traced on the map as a dotted gold line from the fort.""")

# ------------------------------------------------------------------ assignment, a big roster
ASHOT = ("The player has picked The Crypt and is choosing its squad of three from a big company of about forty mercenaries. The picked quest's "
         "poster opens as the briefing stage: the mercs put in the squad stand in its seats, and the squad's power fills toward what the quest needs.")
AREF = ("Two pictures are attached. The first is a quest painting from this game: the place on the stage is painted in its finish; take only the "
        "finish from it. The second is a character sprite sheet from this game: every little figure on the stage is drawn in exactly that "
        "sprite style, super-deformed anime figures about 2.5 heads tall with bold dark outlines and clean cel shading; take only the drawing "
        "style from it, not its background. Face portraits are in the illustration finish described at the end.")
STAGE = ("The stage: The Crypt's place, side-on like a side-scrolling RPG: a flat-roofed stone tomb among rounded headstones and dead trees at "
         "dusk, the tomb and the stones plain and uncarved, violet sky, low green mist. On its right, facing left, three skeleton warriors with "
         "rusty round shields and short spears and a taller skeleton knight with a plain leaf-bladed spear, glowing pale green. On its left, "
         "facing right, three seats as glowing brass rings: seat 1 holds a tall human healer woman in her thirties in white travel robes with "
         "gold hems, a staff topped by a round amber crystal; seat 2 a big green-skinned orc man in his forties in fur and iron armour with a "
         "huge two-handed axe on his shoulder; seat 3 is an empty dashed ring. Along the stage's bottom edge, a power gauge: a clenched fist "
         "icon, a long rounded bar filled with gold to 75% of its length, the number \"190\" at the fill's end, a brass tick at 95% with a "
         "small brass flag \"240\".")
FACES = ("Each merc in the roster is a different grown adult of a fantasy company: men and women of many races (humans of many skin tones, "
         "elves, orcs, dwarves, wolfkin men with wolf heads, catfolk women with human faces and cat ears, dragonkin men with dragon heads), in "
         "their twenties to fifties, each face portrait round. Names and small numbers in the roster are drawn as soft grey strokes.")
ROUTE = ("the route as five round node icons joined by a dotted line (a red badge with a single hand axe, a blue badge with an open eye, a green "
         "badge with a small round dome tent, a red badge with a single hand axe, a larger purple badge with a horned helmet, then a small gold chest)")
FILTERS = "round class filter icons (a shield, a bow with no arrow, a flame for magic, a green leaf for healing)"

def asg(name, layout):
    return f"""{SHOT} {ASHOT}

{AREF}

Layout {name}.

{layout}

{FACES}

{UI_STYLE}

{ILLU}

{FACE}

{RULES}"""

HEAD = 'A slim header bar across the top 6%: a small dark oak tab "All Quests" with an arrow pointing left, then "The Crypt", a blue ribbon chip "Medium" and three gold stars'

AA = asg("A, the stage above a roster grid", f"""1. {HEAD}; at the right, a dark oak button "Auto-Pick" and a glowing brass button "Send", each filling the header's height.
2. {STAGE} The stage spans from 2% to 72% of the width and 8% to 50% of the height.
3. Beside the stage, from 74% to 98% of the width and 8% to 50% of the height: a compact card with {ROUTE} and the foes' two element icons ({ELEM}).
4. The roster panel across the bottom, from 2% to 98% of the width and 52% to 98% of the height: along its top a row of {FILTERS} and a sort chip with a small arrow; under it a grid of round face portraits, fourteen across and three rows deep, forty-two faces, a slim scrollbar at the right edge showing more below. Under each face a slim green health bar; in its corner a small class icon; mercs working a job show a tiny tool icon (an anvil, a sickle, a cooking pot) in the other corner. Three faces glow green, the best matches against these foes. The healer's and the orc's faces are dimmed, with brass "1" and "2" badges. One face, a tall catfolk woman in her late twenties, is being dragged up out of the grid, larger, with a glowing gold trail curving up to the empty seat.""")

AB = asg("B, the stage beside a sorted roster list", f"""1. {HEAD}.
2. The left side, from 2% to 58% of the width: {STAGE} The stage spans 8% to 60% of the height. Under it, from 62% to 97%: {ROUTE}, the foes' two element icons ({ELEM}), and two buttons: a dark oak "Auto-Pick" and a large glowing brass "Send".
3. The roster at the right, from 60% to 98% of the width and 8% to 97% of the height: a header with three sort chips (a fist icon, a green triangle icon, a tool icon) and a row of {FILTERS}; then a list of ten rows, each a horizontal strip: a face portrait, the name as grey strokes, a class icon, a short gold power bar, a green or grey triangle for how well the merc matches these foes, and at the right end the icon of the job the merc would leave (an anvil, a sickle, a cooking pot) or none; the best matches first. The top two rows are the healer and the orc, dimmed with brass "1" and "2" badges; the third row glows gold as the pointer rests on it. A slim scrollbar shows the list runs on for about forty.""")

AC = asg("C, suggested squads and the company grouped by work", f"""1. {HEAD}; at the right a glowing brass button "Send" filling the header's height.
2. {STAGE} The stage spans from 26% to 98% of the width and 8% to 54% of the height.
3. At the left, from 2% to 24% of the width and 8% to 54% of the height, three suggested squads stacked as cards, each three small face portraits in a row, a short gold power bar and a title: "Strongest"; "Best Match", the green-glowing one; "Spare Workers", with a small anvil icon and a green check mark (no work lost at home).
4. The company across the bottom, from 56% to 98% of the height, grouped by where each merc works this week: six groups side by side, each headed by a round room icon (an anvil for the smithy, a sickle for the fields, a cooking pot for the kitchen, a green leaf for the infirmary, a ringed straw target with no arrows for the training yard, a bed for the idle), each group a cluster of six to eight small face portraits, about forty faces in all; the idle group's faces are brightest, the busy groups' faces carry a small tool badge. The healer's face in the infirmary group and the orc's in the training yard group are dimmed with brass "1" and "2" badges. One face from the idle group is being dragged up, larger, with a glowing gold trail curving to the empty seat.""")

for k, v in dict(NA=NA, NB=NB, NC=NC, ND=ND, QA=QA, QB=QB, QC=QC, QD=QD, AA=AA, AB=AB, AC=AC).items():
    open(os.path.join(here, 'prompts', f'{k}.txt'), 'w').write(v + "\n")
    print(k, len(v.split()), 'words', v.count('"') // 2, 'quoted')
