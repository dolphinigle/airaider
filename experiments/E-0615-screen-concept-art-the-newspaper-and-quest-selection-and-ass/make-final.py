# E-0615 finals (D-1103 pt 2033: "create the final versions of these: newspaper and quest screens").
# The accepted prompts (PFA2, PFB, PFE, QC12, SQ6, and PP1 for the click result) with the known leftovers fixed and the set made
# consistent: one week (Week 14), one company, one Snow Wastes with the same numbers on the board and in assignment.
import os, re
here = os.path.dirname(os.path.abspath(__file__))
P = lambda n: open(os.path.join(here, 'prompts', n + '.txt')).read().strip()

def fix(name, s, pairs):
    for a, b in pairs:
        assert s.count(a) == 1, (name, a[:70], s.count(a))
        s = s.replace(a, b)
    return s

SOFT_OLD = "its words are set in a small soft brown serif that stands back from the stories."
SOFT_NEW = ("its words are set in a small serif in a pale, soft tan brown, the colour of weak tea, clearly lighter than the stories' "
            "dark ink, so the filler stands back from the stories.")

FPA = fix('FPA', P('PFA2'), [(SOFT_OLD, SOFT_NEW)])

FPB = fix('FPB', P('PFB'), [
    ("of the company's mess hall in the evening, long plank tables on straight square legs, a bench knocked over,",
     "of the company's mess hall in the evening, under a plain smooth plastered ceiling with no beams in view, long plank tables on "
     "straight square legs, one bench lying on its side with all its planks running the same way,"),
])

FPE = fix('FPE', P('PFE'), [(SOFT_OLD, SOFT_NEW)])

FPP = fix('FPP', P('PP1'), [
    ("The week's paper fills the screen behind, dimmed under a dark veil: only its pictures, its season tiles and its ink rules show, as soft shapes, with no print.",
     "The week's paper fills the screen behind, dimmed under a dark veil: only its masthead band, its row of season tiles, its picture frames "
     "and its ink rules show, as soft shapes, with no print."),
    ("1. The story's title \"New Lovers\" in large bold serif with one gold five-pointed star after it.\n"
     "2. The story's picture, about 70% of the panel's width and centred, in its full 3:2 shape, in the illustration finish:",
     "1. The story's picture across the panel's top, about 86% of the panel's width and centred, in its full 3:2 shape, filling its frame "
     "edge to edge with no margin inside the frame, its title \"New Lovers\" over the picture's top-left in large bold white serif letters "
     "with a dark outline, one gold five-pointed star after it; in the illustration finish:"),
    ("3. Under the picture, the story's line", "2. Under the picture, the story's line"),
    ("4. A row with the two mercs,", "3. A row with the two mercs,"),
    ("5. At the bottom right, a dark oak text button \"Close\".", "4. At the bottom right, a dark oak text button \"Close\"."),
])

GATE_OLD = "a closed iron door (a fail ends the quest)"
GATE_NEW = ("a closed iron door, a plain upright rectangle of iron plates with a ring handle, square-topped and flat-topped, never arched "
            "or rounded (a fail ends the quest)")
FQB = fix('FQB', P('QC12'), [
    (GATE_OLD, GATE_NEW),
    ("then its route as a row of small round icons running across the poster's whole width;",
     "the left part (name and foes row) and the right part (stamp and heart) keep a clear gap between them, nothing touching the heart; "
     "then its route as a row of small round icons running across the poster's whole width;"),
])

CARD = ("2. The picked quest's card at the left, from 1.5% to 23% of the width and 10% to 98% of the height: the Snow Wastes' quest notice "
        "exactly as the quest board draws it, only taller: the Wolfkin Tribes' rough scraped hide in light brown-grey, its edges uneven, "
        "three parallel claw scratches along its border, hung by a cord loop at each top corner from one straight bare branch with a bone "
        "fang hanging from it, and held at its top centre by one big round brass pushpin. Top to bottom: a brown-grey banner with a white "
        "bone fang and \"Wolfkin Tribes\"; a painted window of snowy slopes with snow as soft round dots, a dire wolf, a lynx and a big cave "
        "bear glowing softly, the painting filling the window edge to edge, an orange pill on its top-left with three small white skulls and "
        "\"Lv 8\", three small brass seat circles on a dark plate on its top-right, two filled and one hollow; the win chance as a big round "
        "red wax stamp \"58%\", upright, its number large and bold, pressed over the window's bottom-right corner so it overlaps the painting "
        "a little; under the window at the right, right under the stamp, a cracked red heart \"35%\"; at the left, beside the heart and "
        "clear of it, the name \"Snow Wastes\" in bold serif and under it the foes row: a flame icon with a small green triangle pointing up "
        "and a pale blue hexagon gem with a smooth face and a small red triangle pointing down; under that, on their own row, two mod chips "
        "\"Thorns\" with a single curved thorny stem and \"Regenerating\" with a green leaf; the requester's words in small italic serif "
        "\"Big beast. North woods. Hunt with us.\"; the route as a row of small round icons across the card's whole width: a wolf's head, a "
        "brown pawprint with a small cracked red heart badge at its corner, a lynx's head, a larger glowing bear's head, a small chest; and "
        "the rewards, each an icon with its count beside it: a plain gold coin \"340\", a bundle of grey furs \"12\", a small blue crystal "
        "shard \"2\".\n\n")
s = P('SQ6')
s, n = re.subn(r"2\. The picked quest's card at the left,.*?\n\n(?=3\. The middle)", lambda m: CARD, s, flags=re.S)
assert n == 1, 'card'
FAS = fix('FAS', s, [
    ("each a small tab of its quest's own notice paper (the Elven Woods' pale green, the Wolfkin Tribes' rough brown-grey, the Southern "
     "Isles' saffron, the company's plain cream, Ember Lair's charred dark parchment, the threat's torn dark red) with a coloured top edge "
     "in its difficulty's colour,",
     "each tab cut from its quest's own notice paper and filled with it edge to edge, so the tabs differ at a glance: Robbers' Woods plain "
     "cream notice paper with a tiny brass tack, The Crypt fine pale green vellum with a thin gilded vine edge, Snow Wastes rough light "
     "brown-grey hide with ragged edges, Sunken Mill bright saffron paper with a thin teal wave edge, Ember Lair charred near-black "
     "parchment with glowing ember edges, Raid on the Hold torn dark red poster paper; along each tab's top a thin strip in its "
     "difficulty's colour,"),
    ("\"Snow Wastes\" \"64%\"", "\"Snow Wastes\" \"58%\""),
    ("a wolf's head \"90%\", a brown pawprint \"82%\" with a tiny square face of the wolfkin beside it, a lynx's head \"79%\", a larger bear's head \"66%\"",
     "a wolf's head \"88%\", a brown pawprint with a small cracked red heart badge \"70%\" with a tiny square face of the wolfkin beside it, "
     "a lynx's head \"76%\", a larger bear's head \"61%\""),
    ("filled two-thirds in orange with \"64%\" and \"Risky\"", "filled a little over half in orange with \"58%\" and \"Risky\""),
    ("\"Injury 30%\"", "\"Injury 35%\""),
])


# The prompt readers' fixes (two zero-context Opus readers), those that lower a risk without moving an accepted layout.
CHEV = " a level chip has a small gold chevron as its icon."
SEAS_OLD = "grouped by season, each season four weeks:"
SEAS_NEW = "grouped by season, each full season four weeks, so this row shows two weeks of autumn, four of winter, four of spring and two of summer:"
PALE_OLD = "Every label is horizontal, large enough to read at a glance, and high contrast against what is behind it."
PALE_NEW = ("Every label is horizontal, large enough to read at a glance, and high contrast against what is behind it, except the filler's "
            "words, which are pale on purpose.")
def paper(name, s, extra=()):
    pairs = [(SEAS_OLD, SEAS_NEW), ("Numbers sit in chips: a rounded pill with its icon on the left and the number on the right;" + CHEV,
                                     "Numbers sit in chips: a rounded pill with its icon on the left and the number on the right.")]
    return fix(name, s, pairs + list(extra))
FPA = paper('FPA', FPA, [(PALE_OLD, PALE_NEW)])
FPE = paper('FPE', FPE, [(PALE_OLD, PALE_NEW)])
FPB = paper('FPB', FPB, [
    ("\"New Lovers\": a moonlit smooth stone wall with no openings, a full moon and no stars in the sky; its cast, a dark-haired human man "
     "and an auburn-haired human woman in their thirties sitting side by side at leisure,",
     "\"New Lovers\": a moonlit walk along the top of a smooth stone wall, two round glass lanterns glowing warm set on the wall's top, the "
     "dark hills and tiny round dots of starlight beyond; its cast, a dark-haired human man and an auburn-haired human woman in their "
     "thirties sitting side by side on the wall's edge at leisure,"),
    ("one bench lying on its side with all its planks running the same way,",
     "one bench lying on its side, its ends solid wooden slabs with no legs, all its planks running the same way,"),
    ("The two boxes share the column's full height with tall, roomy rows.",
     "The two boxes share the column's height above the button, with tall, roomy rows."),
])
FPP = fix('FPP', FPP, [
    ("about 86% of the panel's width and centred,", "about 78% of the panel's width and centred,"),
    ("two plain glass lanterns glowing warm on posts,", "two round glass lanterns glowing warm, set on the wall's top,"),
])
DOOR_OLD = "a closed iron door, a plain upright rectangle of iron plates with a ring handle, square-topped and flat-topped, never arched or rounded"
DOOR_NEW = "a closed iron door, one solid flat-topped slab of dark iron with a ring handle, square at the top, never arched or rounded"
FQB = fix('FQB', FQB, [
    (DOOR_OLD, DOOR_NEW),
    ("in its difficulty's colour (green, blue, orange, orange, purple; the threats' points and tags red)",
     "in its difficulty's colour (Robbers' Woods green, The Crypt blue, Snow Wastes orange, Sunken Mill orange, Ember Lair purple; the "
     "two threats' points and tags red)"),
])
FAS = fix('FAS', FAS, [
    ("the Snow Wastes' quest notice exactly as the quest board draws it, only taller:",
     "the Snow Wastes' quest notice in the quest board's own style, only taller, with the requester's words added:"),
    ("a dire wolf, a lynx and a big cave bear glowing softly, the painting filling the window edge to edge,",
     "a dire wolf, a lynx and a big cave bear, the painting filling the window edge to edge,"),
    ("the foes row: a flame icon with a small green triangle pointing up and a pale blue hexagon gem with a smooth face and a small red "
     "triangle pointing down; under that, on their own row, two mod chips",
     "the foes row, in this order: a flame icon with a small green triangle pointing up, a pale blue hexagon gem with a smooth face and a "
     "small red triangle pointing down, then two mod chips"),
    ("and a threat tab with a dark red top edge, \"Raid on the Hold\" \"81%\"",
     "and the threat's tab, its top strip red, as a threat's always is, \"Raid on the Hold\" \"81%\""),
    ("a chip with an arrow pointing right and \"10%\"", "a chip with a plain gold coin, a small green up triangle and \"10%\""),
    ("a plain gold coin \"340\" with a small green up triangle and \"10%\"",
     "a plain gold coin \"340\" beside a chip with a plain gold coin, a small green up triangle and \"10%\""),
    ("Northern shieldmaiden in her thirties in mail", "Northern shieldmaiden in her thirties in chain mail"),
    ("catfolk women with human faces and cat ears", "grown catfolk women with mature human faces and cat ears"),
])

for name, txt in [('FPA', FPA), ('FPB', FPB), ('FPE', FPE), ('FPP', FPP), ('FQB', FQB), ('FAS', FAS)]:
    open(os.path.join(here, 'prompts', name + '.txt'), 'w').write(txt + "\n")
    print(name, len(txt.split()), 'words')
