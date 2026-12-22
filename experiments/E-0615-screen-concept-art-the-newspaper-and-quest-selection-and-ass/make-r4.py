# E-0615 round 4 (D-1103 pt 2001).
#   PD   the paper fixed: the caravan is not about the company's units, so no cast and no Go (Go only leads to a screen an event's answer
#        has, D-1150); the calendar in four-week seasons (v6; v5 has three); the filler kept because this week has spare space.
#   PP1  what a click opens: a news story ("New Lovers") as a popup over the paper.
#   PP2  what a click opens: next week's Bandit Raid (a Coming Up row or its calendar tile) as a popup, with its way to the board.
#   QA4  quest selection readable at a glance: rich rows (v5 poster facts in each) beside the map.
#   QB4  quest selection readable at a glance: a grid of full posters beside the map.
#   SA   assignment with the game's generic unit selector (v5's tray: filters, sorts, cards) as a side panel.
#   SB   assignment with the generic selector as v5's bottom tray.
import os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'make-r3.py')).read())

UI_STYLE = UI_STYLE.replace("; a level chip has a small gold chevron as its icon.", "; a level chip is its text alone, with no icon.")
assert 'text alone' in UI_STYLE

# ------------------------------------------------------------------ the paper
CAL4 = ("The calendar: twelve small square tiles in a row, centred and evenly spaced, the coming twelve weeks, grouped by season, each season "
        "four weeks: the first two tiles are the last two weeks of autumn in oranges and golds, the next four winter, covered in smooth white "
        "snow drifts, the next four spring in fresh greens with blossom, the last two summer in bright gold fields. A thin ink rule parts the "
        "seasons, and over each group its season's name in small caps: \"Autumn\", \"Winter\", \"Spring\", \"Summer\". The first tile, this "
        "week, has a bright brass border. Four tiles carry a small round badge in a corner: tile 2 a red badge with a burning torch, tile 3 a "
        "white badge with a grey cloud dotted with round white dots, tile 4 a purple badge with a plain unmarked paper lantern, tile 6 a blue "
        "badge with a plain blue pennant of one solid colour. The tiles carry no numbers.")
PD = PC
for a, b in [
    (CAL, CAL4),
    ("Its cast on its bottom-left, in front of the painted people: \"Hedda\", a grey-haired human quartermaster woman in her fifties with a lined, shrewd face, in her work pose, writing in a ledger, a small white speech bubble over her holding a plain gold coin; and \"Brakk\", a broad black-bearded human man in his thirties with a broken nose, in his celebrate pose, one fist raised, a small white speech bubble over him holding three dots. ",
     "This story is not about the company's mercs or thralls, so its picture has no cast: only the painting. "),
    (" and a small dark oak button \"Go ▸\"", ""),
    ("\"1w\", a red burning torch, \"Bandit Raid\" in red; \"3w\", a plain unmarked purple paper lantern, \"Moon Festival\"; \"5w\", a plain blue pennant of one solid colour, \"Jarl's Envoy\"; \"7w\", a grey cloud dotted with round white dots, \"Winter Comes\".",
     "\"1w\", a red burning torch, \"Bandit Raid\" in red; \"2w\", a grey cloud dotted with round white dots, \"Winter Comes\"; \"3w\", a plain unmarked purple paper lantern, \"Moon Festival\"; \"5w\", a plain blue pennant of one solid colour, \"Jarl's Envoy\"."),
    ("Then, as decoration with nothing to do with the company, in the style of an old printed paper:", "Then, filling the column's spare space, as decoration with nothing to do with the company, in the style of an old printed paper:"),
]:
    if a not in PD: raise SystemExit('PD: missing ' + a[:60])
    PD = PD.replace(a, b)
# the cast block's name rule lives in CAST (a module string); rebuild it for the paper without names
CAST_N = ("The cast, as the game shows it: the mercs a story touched appear on the bottom-left of its picture as small sprites, with no box "
          "around them, each lightly outlined in white with a soft shadow at its feet. Each appears in the pose the event picks for it. A story "
          "that is not about the company's mercs or thralls has no cast.")
assert CAST in PD
PD = PD.replace(CAST, CAST_N)

POPBG = ("The week's paper fills the screen behind, a cream newsprint page with a masthead, a row of season tiles and three columns of "
         "stories, dimmed under a dark veil and softly blurred so it reads only as a background.")
PP1 = f"""{SHOT} The player has clicked a small news story on the week's paper, and it opens large as a popup over the paper.

{SPR}

{POPBG}

Over it, centred, a popup panel about 56% of the screen's width and 88% of its height: a parchment card with a dark oak frame and brass trim, a soft shadow under it. Top to bottom:
1. The story's title "New Lovers" in large bold serif with one gold five-pointed star after it.
2. The story's picture across the panel's width in its full 3:2 shape, in the illustration finish: a moonlit walk along the top of a smooth stone wall, two lanterns glowing warm on posts, the dark hills and stars beyond; no painted people in it. On its bottom-left, its cast as small sprites, each lightly outlined in white with a soft shadow at its feet, in their leisure pose: a dark-haired human man in his thirties and an auburn-haired human woman in her thirties sitting side by side on the wall's edge, her head on his shoulder, a small pink heart floating up over them.
3. Under the picture, the story's line in serif: "Tamsin and Odo were seen on the walls after dark, again."
4. A row with the two mercs: for each, a square face portrait with its first name under it, "Odo" and "Tamsin", and beside each a small green chip with a smiling face and "Mood ▲"; between the two faces a pink chip with a heart and "Lovers".
5. At the bottom right, a dark oak text button "Close".

{UI_STYLE}

{ILLU}

{FACE}

{RULES}"""

PP2 = f"""{SHOT} The player has clicked next week's Bandit Raid in the week's paper (its row in Coming Up), and it opens as a popup over the paper: what is coming, what it costs if nobody answers it, and the way to answer it.

{POPBG}

Over it, centred, a popup panel about 50% of the screen's width and 80% of its height: a parchment card with a dark red frame and brass trim, a soft shadow under it. Top to bottom:
1. A small brass badge "1w" and the title "Bandit Raid" in large bold serif, dark red.
2. Its picture across the panel's width in its full 3:2 shape, in the illustration finish: a stone fort's wall at night seen from outside, the torches of a bandit war band gathering in the woods below it, a few rough grown men in hoods with clubs and round shields, faces lit by the torches; no cast.
3. Under the picture, its line in serif: "A war band camps in the north woods. Meet them, or they hit the Hold."
4. A row headed "If nobody goes": two red chips, a plain gold coin and "150", a bundle of green herbs with parallel stems and "60".
5. A row headed "To answer it": a small poster-like chip of the raid's quest with three small white skull icons with no bones under them, "Lv 8" and a red wax seal "81%".
6. At the bottom, two buttons: a large glowing brass "To the Quest Board" and a dark oak text button "Close".

{UI_STYLE}

{ILLU}

{RULES}"""

# ------------------------------------------------------------------ quest selection at a glance
QREF4 = QREF.replace("its place names drawn as soft grey strokes", "and no place names") if "soft grey strokes" in QREF else QREF
SK = "small white skull icons with no bones under them"
ROWS = f"""The seven quests and their facts, each shown on its own entry, in this order:
1. "Robbers' Woods": a green difficulty pill with one {SK.replace('icons', 'icon')} and "Lv 6"; no faction, a small grey chip "Company work"; a sunny forest with bandits holding clubs; weak: a flame icon with a small green triangle pointing up; resists: a wind swirl icon with a small red triangle pointing down; no mods; its route: a fight icon (a bandit's head) "95%", a check icon (a brass key) "90%", a bandit's head "93%", a small chest; its seal "92%"; a cracked red heart "5%"; its reward: a plain gold coin "120" and a small cloth sack; two hollow seat circles.
2. "The Crypt": a blue pill with two skulls and "Lv 7"; a grey chip "Company work"; a squat stone vault in a hillside at dusk with no graves, skeletons with round shields; weak: a plain round gold sun disc with no rays, green triangle; resists: a pale blue hexagon gem, red triangle; no mods; route: a skull's head "85%", an open eye "80%", a skull's head "82%", a larger glowing skull's head (the boss) "74%", a chest; seal "74%"; heart "20%"; reward: coin "210" and a purple gem; three seat circles.
3. "Snow Wastes": an orange pill with three skulls and "Lv 8"; a brown-grey faction banner with a white fang, "Wolfkin Tribes"; snowy slopes, a dire wolf, a lynx, a big cave bear; weak: flame, green triangle; resists: pale blue hexagon gem, red triangle; two mod chips, "Thorns" with a short thorny twig, "Regenerating" with a green leaf; route: a wolf's head "88%", a brown pawprint "70%", a lynx's head "76%", a larger glowing bear's head "61%", a chest; seal "58%"; heart "35%"; reward: coin "340", a bundle of grey furs, a small blue crystal shard; three seat circles.
4. "Sunken Mill": an orange pill with three skulls and "Lv 8"; a sea-blue faction banner with a white wave, "Southern Isles"; a half-sunk mill house in a misty marsh with no wheel, frog-like swamp creatures with spears; weak: a yellow lightning bolt, green triangle; resists: a blue water drop, red triangle; one mod chip "Thorns"; route: a frog's head "84%", a frog's head "80%", a brown pawprint "72%", a larger glowing frog's head "55%", a chest; seal "46%"; heart "40%"; reward: coin "320" and a stack of logs; three seat circles.
5. "Ember Lair": a purple pill with four skulls and "Lv 10"; a straight-sided sand timer chip "3 weeks"; a red volcanic cave mouth, horned lava imps; weak: blue water drop, green triangle; resists: flame, red triangle; two mod chips, "Regenerating" with a green leaf and "Elite" with a small gold crown; route: an imp's head "60%", an imp's head "55%", a larger glowing black drake's head "28%", a chest; seal "19%"; heart "70%"; reward: coin "800" and a jewelled gold crown; three seat circles.
6. "Raid on the Hold": a dark red threat entry with a red flame-edged frame and a timer chip "1 week"; the company's stone fort at night with bandit torches at its walls; instead of a reward, what is lost if nobody goes: red chips, a plain gold coin "150" and green herbs "60"; seal "81%"; three seat circles.
7. "Thrall Escape": a dark red threat entry, a timer chip "1 week"; a broken iron chain on a muddy forest path.
Each seal is a round red wax seal with the win chance in it; the cracked red heart beside it is the injury chance."""

QA4 = f"""{SHOT} This is the weekly quest board: the player picks one quest a week for a squad. Every quest's key facts can be read at a glance, without clicking.

{QREF4}

The layout:
1. A slim header bar across the top 6%: "Quest Board" at the left on a dark oak strip, a brass chip "Week 14" at the right.
2. The quest list at the left, from 1.5% to 62% of the width and 8% to 98% of the height: a column of rich quest rows, each about 17% of the screen's height, five fitting, a slim scrollbar on the right edge and the top edge of a sixth row cut off at the bottom: the list scrolls for the rest. Each row is one horizontal strip, left to right: a small 3:2 painted window of its place; then a block with the name in bold serif, its difficulty pill and its faction banner or chip; then a block with its weak and resist icons and its mod chips; then its route as a row of small round icons, each with its odds under it; then its seal and heart; then its reward and its seats. Row 3, Snow Wastes, is the picked one: it glows warm gold and a glowing brass button "Choose Squad" sits at its right end.
3. The map at the right, from 63.5% to 98.5% of the width and 8% to 98% of the height, in a dark oak frame: the world map from the second picture at full brightness, cropped to fill the frame, never squeezed. The company's fort as a small glowing stone keep; seven round brass pins at the quests' places carrying "1", "2", "3", "4", "5", "6" and "7", pins 6 and 7 red and close to the fort; pin 3 glows, and a dotted gold route runs to it from the fort.

{ROWS}

{UI_STYLE}

{ILLU}

{RULES}"""

QB4 = f"""{SHOT} This is the weekly quest board: the player picks one quest a week for a squad. Every quest's key facts can be read at a glance, without clicking.

{QREF4}

The layout:
1. A slim header bar across the top 6%: "Quest Board" at the left on a dark oak strip, a brass chip "Week 14" at the right.
2. The quests as a grid of full posters at the left, from 1.5% to 74% of the width and 8% to 98% of the height: four posters in the top row and three in the bottom row, each poster about 17.5% of the screen's width and 44% of its height, small gaps between them, an empty dashed slot where an eighth would go. Each poster is a parchment card with a dark oak frame, top to bottom: its faction banner across its top (or the grey "Company work" chip); a painted 3:2 window of its place in the first picture's finish, its difficulty pill on the window's top-left; its name in bold serif; a row with its weak and resist icons and its mod chips; its route as a row of small round icons with their odds under them; a row with its seal and heart at the left and its reward and seats at the right. The two threat posters have dark red flame-edged frames. Poster 3, Snow Wastes, is the picked one: it glows warm gold, and a glowing brass button "Choose Squad" sits along its bottom edge.
3. The map at the right, from 75.5% to 98.5% of the width and 8% to 98% of the height, a tall dark oak frame: the world map from the second picture, cropped to fill the tall frame, never squeezed; the fort as a small glowing stone keep; seven round brass pins carrying "1", "2", "3", "4", "5", "6" and "7"; pin 3 glows with a dotted gold route to it from the fort.

{ROWS}

{UI_STYLE}

{ILLU}

{RULES}"""

# ------------------------------------------------------------------ assignment with the generic selector
TOP = QB3[:QB3.index("5. The roster at the right")]
assert "4. The summary bar" in TOP
GEN_CARD = ("Each unit card, the same card the game uses everywhere: a square face portrait filling its top, a small level pill on the face's "
            "bottom-left corner with the level number, a slim green health bar under the face, the first name in bold sans-serif, and one "
            "fact line, which on this screen reads the merc's Power, a clenched fist icon and the number, then a small green triangle pointing "
            "up or a red one pointing down for how it matches these foes. At most one mark at the card's top-right corner: a cracked red heart "
            "for an injured merc.")
UNITS = [("Sigrid", 9, 86), ("Rusk", 8, 74), ("Mira", 8, 79), ("Torv", 7, 70), ("Ama", 8, 77), ("Kell", 6, 61), ("Bram", 7, 66),
         ("Nia", 9, 83), ("Garrow", 5, 52), ("Hesk", 7, 68), ("Odo", 8, 72), ("Tamsin", 7, 64), ("Borin", 6, 58), ("Lira", 8, 75)]
def cards(n):
    return "; ".join(f"\"{nm}\" level \"{lv}\" Power \"{pw}\"" for nm, lv, pw in UNITS[:n])
FILTERS4 = ("filter chips, each a small icon, a word and a count: \"All 40\", \"Idle 6\", a cracked red heart \"Hurt 3\", \"Can level 2\", "
            "\"Thralls 8\"; and sort chips \"Place\", \"Power\", \"Level\", \"Power\" lit")
SA = TOP.replace("The layout:", "The layout (the company's units are picked with the game's own unit selector, the same panel used on every screen):") + f"""5. The unit selector at the right, from 62% to 98% of the width and 8% to 97% of the height, a dark oak panel. Its head: {FILTERS4}. Under it a grid of unit cards, three across and four rows deep, twelve cards, a slim scrollbar at the right edge, its thumb a quarter of its track. {GEN_CARD} The cards, left to right and top to bottom: {cards(12)}. Sigrid's and Rusk's cards are dimmed with brass "1" and "2" badges (in the squad); Mira's card glows gold as the pointer rests on it; Bram's card is greyed with the cracked red heart.

Each merc is a different grown adult of a fantasy company: men and women of many races (humans of many skin tones, elves, orcs, dwarves, wolfkin men with wolf heads, catfolk women with human faces and cat ears, dragonkin men with dragon heads), in their twenties to fifties.

{{UI}}

{{IL}}

{{FA}}

{{RU}}""".replace('{UI}', UI_STYLE).replace('{IL}', ILLU).replace('{FA}', FACE).replace('{RU}', RULES)

SB = f"""{SHOT} The player has picked the Snow Wastes, a hard quest the Wolfkin Tribes asked for, and is choosing its squad of three from a company of about forty mercenaries, picked with the game's own unit tray along the bottom, the same tray used on every screen.

Two pictures are attached. The first is a quest painting from this game: the place on the stage is painted in its finish; take only the finish from it. The second is a character sprite sheet from this game: every little figure on the stage is drawn in exactly that sprite style, super-deformed anime figures about 2.5 heads tall with bold dark outlines and clean cel shading, grown adults with adult faces; take only the drawing style from it, not its background. Face portraits are in the illustration finish described at the end.

The layout:
1. A slim header bar across the top 6%: a small dark oak tab "All Quests" with an arrow pointing left; then "Snow Wastes" in bold serif, an orange pill with three {SK}, "Hard" and "Lv 8", and a small brown-grey ribbon with a white fang and "Wolfkin Tribes".
2. The briefing stage at the left, from 2% to 62% of the width and 7% to 44% of the height, framed in dark oak: snowy slopes in falling snow drawn as soft round dots, side-on. On its right, facing left: a dire wolf, a lynx and a huge cave bear glowing softly. On its left, facing right, three seats as glowing brass rings in a row; from left to right seat 3 (an empty dashed ring), seat 2 holding a grey-furred wolfkin hunter man in his forties with a bow and no arrow nocked, seat 1 at the front holding a red-haired Northern shieldmaiden in her thirties in mail with a plain round wooden shield with a round central boss and no bands, her hand axe held low at her side. Along the stage's top edge, the route as small round stop icons joined by a dotted line, each with its odds: a wolf's head "90%", a brown pawprint "82%" with a tiny square face of the wolfkin under it, a lynx's head "79%", a larger bear's head "66%", a small gold chest.
3. Under the stage, from 2% to 62% of the width and 45% to 76% of the height, three equal columns in the seats' order: seat 3: an empty dashed square and a grey label "Empty"; seat 2: the wolfkin's square face with a slim green health bar, a small square item slot holding a coil of rope, chips: a clenched fist "74", a cracked red heart "0", a green triangle pointing up, a glowing brown pawprint "6"; seat 1: the shieldmaiden's square face with a slim green health bar, a chip with an arrow pointing right and "10%", an item slot holding a plain round red potion flask with no label, chips: a clenched fist "86", a cracked red heart "0", a green triangle pointing up, a red triangle pointing down.
4. The summary at the right, from 64% to 98% of the width and 7% to 76% of the height, a tall parchment panel, top to bottom: a large round ring gauge filled two-thirds in orange with "64%" in its middle and "Risky" under it; a chip with a cracked red heart and "Injury 30%"; a plain gold coin "340" with a small green chip, an up triangle and "10%"; a row headed "Work lost at home" with a small anvil and a small hoe, each with a short red down triangle; then a large glowing brass "Send" button and, above it, two dark oak text buttons "Clear" and "Auto-Pick".
5. The unit tray across the bottom, from 78% to 100% of the height, the full width, a dark oak bar. Its head row: {FILTERS4}, and at its far right a small fold arrow pointing down. Under it one row of fourteen unit cards side by side, a small "◀ 4" at the left end and "22 ▶" at the right end (cards off each side). {GEN_CARD} The cards, left to right: {cards(14)}. Sigrid's and Rusk's cards are dimmed with brass "1" and "2" badges (in the squad); Mira's card glows gold, lifted slightly, as the pointer rests on it; Bram's card is greyed with the cracked red heart.

Each merc is a different grown adult of a fantasy company: men and women of many races (humans of many skin tones, elves, orcs, dwarves, wolfkin men with wolf heads, catfolk women with human faces and cat ears, dragonkin men with dragon heads), in their twenties to fifties.

{UI_STYLE}

{ILLU}

{FACE}

{RULES}"""

exec(open(os.path.join(here, 'fix-r4.py')).read())
for k, v in dict(PD=PD, PP1=PP1, PP2=PP2, QA4=QA4, QB4=QB4, SA=SA, SB=SB).items():
    open(os.path.join(here, 'prompts', f'{k}.txt'), 'w').write(v + "\n")
    print(k, len(v.split()), 'words', v.count('"') // 2, 'quoted')
