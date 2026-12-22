# E-0615 round 6 (D-1103 pt 2014).
#   PFA  the paper, a quiet week: a small lead, two minor news in one column, the spare space padded with adverts and unrelated news.
#   PFB  the paper, a busy company week: the lead story is about the company's mercs and a thrall, so their sprites stand on its picture.
#   QC6  quest selection: round 5's board with each faction's paper styled more freely; the threats laid out like every quest.
#   SQ6  assignment: one sort button (closed) beside the icon filters; full-size quest tabs, the seventh cut off at the right (scrolls).
import os, re
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'make-r5.py')).read())

HEAD = f"""{SHOT} {PAPER}

{{SPR}}

Every story picture fills its frame edge to edge, with no margin inside the frame, and carries its title over the picture's top-left in white letters with a dark outline.

The layout:
1. The masthead across the top 12%: "The Week's Paper" centred in a very large bold classic serif between two thin double ink rules; {PLAQUE} at the right end of the lower rule.
2. Under it, across the full width, from 13% to 22% of the height: {CAL4}
3. Three columns under the calendar, from 24% to 100% of the height, fine ink rules between them."""
TAIL = f"""
{UI_STYLE_P}

{ILLU}

{FACE}

{RULES}"""
RIGHT_WEEK = WEEK + " Then a box headed \"Coming Up\": four rows, each a small round cream badge in dark ink with how far off it is, a round icon and a short title: \"1w\", a red burning torch, \"Bandit Raid\" in red; \"2w\", a grey cloud dotted with round white dots, \"Winter Comes\"; \"3w\", a plain unmarked purple paper lantern, \"Moon Festival\"; \"5w\", a plain blue pennant of one solid colour, \"Jarl's Envoy\"."
SPRITES = ("The cast, as the game shows it: when a story is about the company's own people, the mercs and thralls it touched stand on the "
           "bottom-left of its picture as small sprites drawn exactly in the attached sprite sheet's style, simpler and bolder than the "
           "painting, each with a white outline and a soft shadow at its feet, like game figures standing on top of the picture, in the pose "
           "the story picks; a story not about them has no cast. They are grown adults with adult faces. No sprite carries a name label.")
ENG = "a tiny engraving-style picture"

PFA = (HEAD.replace('{SPR}', SPR) + f"""
The left column, from 2% to 25% of the width: the heading "News", then this week's minor news in one column, each a 3:2 picture tile across the column's width with its title over it: "Wolves Seen": a misty forest edge at dusk, a few pairs of glowing wolf eyes; "Well Repaired": a round stone well in a farmyard with a smooth new cone roof and no windlass. This is a quiet week: under them the column is filled out with decoration that has nothing to do with the company, in the style of an old printed paper: a boxed advertisement with a thin ink border, {ENG} of a pair of sturdy boots and "Boots Mended While You Wait"; and an unrelated news item, {ENG} of a stone bridge with a toll booth and its title "Bridge Toll Up Again", no body text.
The centre column, from 27% to 73% of the width: the week's lead story, a small one: its picture across the column's whole width, filling its frame edge to edge in a 3:2 shape, its title "First Frost" over the picture's top-left in large bold white serif letters with a dark outline, one gold five-pointed star after it: a painting in the illustration finish of a quiet fort yard at dawn, the first white frost on the cobbles and on a cart's bed, the breath of a pony steaming, no people, low pale golden light with no rays. This story is not about the company's people, so its picture has no cast. Under the picture, one row: the story line "The yard froze overnight. Winter is close." and one chip, a blue icicle with "Cold Snap". Under that, as filler, a row of two boxed advertisements side by side, each with {ENG} and a short line in bold sans-serif: a round wooden bathtub with steam curling up, "Hot Baths at the Goose"; a basket of fish, "Fresh Eels Daily".
The right column, from 75% to 98% of the width: {RIGHT_WEEK} Then, filling the spare space, an unrelated news item, {ENG} of a huge turnip on a cart and its title "Giant Turnip Wins Fair", no body text. At its bottom: {BUTTON}.
""" + TAIL)

PFB = (HEAD.replace('{SPR}', SPR) + f"""
{SPRITES}

The left column, from 2% to 25% of the width: the heading "News", then this week's minor news in one column, each a 3:2 picture tile across the column's width with its title over it, a slim scrollbar on the column's right edge: more below. The tiles, top to bottom:
   - "New Lovers": a moonlit smooth stone wall with no openings, a full moon and no stars in the sky; its cast, a dark-haired human man and an auburn-haired human woman in their thirties sitting side by side at leisure, a small pink heart over them;
   - "Training Mishap": a dusty training yard with round straw archery butts with painted rings lying on bales; its cast, a tall grown elf woman in her thirties with one arm in a plain white sling, its strap over one shoulder only, standing a little hunched as if it aches;
   - "Smithy Upgraded": a stone smithy with plain walls and no windows, a big new forge glowing with round embers; its cast, a red-scaled dragonkin smith hammering at the anvil.
The centre column, from 27% to 73% of the width: the week's lead story, about the company's own people: its picture across the column's whole width, filling its frame edge to edge in a 3:2 shape, its title "Brawl in the Mess Hall" over the picture's top-left in large bold white serif letters with a dark outline, two gold five-pointed stars after it: a painting in the illustration finish of the company's mess hall in the evening, long plank tables, a bench knocked over, a pot of stew spilled across the floor, bowls rolling, warm lantern light; no painted people. Its cast on its bottom-left, as sprites: a big green-skinned orc man in his forties and a broad black-bearded human man in his thirties, squared up to each other with their fists raised, angry, a small dark scribble cloud over them; and behind them a thrall, a thin grown human man in his thirties in plain grey work clothes with an iron ring at his neck, holding an empty ladle, startled. Under the picture, two rows: first the story line "Grukk and Brakk came to blows over the last bowl." and two effect chips: a red chip with a stew pot and "20", a red chip with a frowning face and "Mood ▼"; then the small square face portrait of a merc, a grey-haired human quartermaster woman in her fifties with a lined, shrewd face, with a white speech bubble beside it: "Both of them are cleaning the pots for a week."
The right column, from 75% to 98% of the width: {RIGHT_WEEK} At its bottom: {BUTTON}. No adverts this week: the page is full.
""" + TAIL)

# ------------------------------------------------------------------ quest selection: freer papers, threats like every quest
FREE = ("Every poster is a quest notice in the hand of whoever asked, so each faction's notice is its own object, drawn freely: the "
        "company's own work on a plain cream notice pinned with two brass tacks, a simple ink border; the Elven Woods' on a sheet of fine "
        "pale green vellum with a gilded border of flowing vines and leaves, small elegant leaf and thin crescent-moon symbols in its "
        "corners, the text in a graceful serif, a white silk ribbon banner with a green leaf and \"Elven Woods\"; the Wolfkin Tribes' "
        "on a rough scraped hide in brown-grey, its edges uneven, laced at the corners with cord to a frame of two bare branches, three "
        "claw scratches across its border, a bone fang hanging from the top, the text daubed in dark paint, a brown-grey banner with a "
        "white bone fang and \"Wolfkin Tribes\"; the Southern Isles' as a crisp printed harbour bill on saffron paper with a teal wave "
        "border, a round red wax seal at its foot, a saffron banner with a round sun disc with no rays over teal waves and \"Southern "
        "Isles\"; the nightmare on charred dark parchment with glowing ember edges; the threats on torn dark red warning posters nailed "
        "up at the corners. Each poster, top to bottom:")
QC6 = QC5
QC6, n = re.subn(r"Every poster is a quest notice:.*?Each poster, top to bottom:", FREE, QC6, flags=re.S)
assert n == 1, 'papers'
QC6 = fix('QC6', QC6, [
    ("The threat posters (6 and 7) carry every fact the other posters carry, plus their timer chip and a red row of what is lost if nobody goes.",
     "The threat posters (6 and 7) are laid out exactly like every other poster, with their timer chip."),
    (" reward: coin \"90\"; and a red row \"If nobody goes\" with two red-edged chips, a plain gold coin \"180\" and a bunch of green herbs \"60\";", " reward: coin \"90\";"),
    (" reward: the small square face of the runaway, a grown man in his thirties with a shaved head, brought back; and a red row \"If nobody goes\" with the same face greyed;", " reward: the small square face of the runaway, a grown man in his thirties with a shaved head, brought back;"),
])

# ------------------------------------------------------------------ assignment: a sort button, full-size tabs that scroll
SQ6 = fix('SQ6', SQ5, [
    ("then seven small quest tabs side by side,", "then the quest tabs side by side, full size, each about 12% of the screen's width,"),
    ("and two threat tabs with a dark red top edge and no skulls, \"Raid on the Hold\" \"81%\" and \"Thrall Escape\" \"70%\".",
     "and a threat tab with a dark red top edge, \"Raid on the Hold\" \"81%\"; a seventh tab is cut off by the screen's right edge, only its left part showing, with a small arrow button pointing right over it: the row scrolls right for more."),
    ("its sort button at the row's right end, showing a brown pawprint: it is open, and under it a sort menu drops over the upper half of the top row's right three cards, their names and fact lines showing below it: a small parchment panel holding a grid of round skill icons, seven across and three rows deep, every skill in the game, each a small painted icon with no words: a hand axe, a bow with no arrow, a flame, a pale blue orb, a green leaf, a running boot, a cooking pot, a hammer, a spool of thread with a needle lying flat beside it, a pickaxe, a paintbrush, two hands in a handshake, a pennant on a single pole, a snarling face, a closed brown book, an anvil, a brass key, a horseshoe, a mortar with its pestle standing upright in the bowl, a round glass flask, a brown pawprint; the brown pawprint is lit: the cards are sorted by that skill, highest first;",
     "at the row's right end, apart from the filters, one sort button: a small square button with a sort icon of three stacked bars of falling length and a tiny brown pawprint beside it, showing the cards are sorted by Survival; it is closed (a click opens the list of what to sort by);"),
    ("the cards under it, a grid four across and three rows deep, the top row partly under the open menu,", "the cards under it, a grid four across and three rows deep,"),
])
SQ6 = SQ6.replace("The screen shows every quest as a tab to switch between them,", "The screen shows the quests as tabs to switch between them,")

exec(open(os.path.join(here, 'fix-r6.py')).read())
for k, v in dict(PFA=PFA, PFB=PFB, QC6=QC6, SQ6=SQ6).items():
    open(os.path.join(here, 'prompts', f'{k}.txt'), 'w').write(v + "\n")
    print(k, len(v.split()), 'words', v.count('"') // 2, 'quoted')
