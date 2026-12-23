# E-0624 round 4 (pt 2067): the designer on round 3: v5's working layout, polished: A's RimWorld goods column on the left (smaller
# type, about 30 rows, the up/down change), C's unit list on the right made better and scrollable (up to 50 or more units), the menus at
# the bottom, only the layer symbols at the bottom right (no zoom, no minimap), v5's full top bar, no alert tabs; the full goods list
# like D but on the left with the change; and a mock of the units as cards at the bottom (Sultan's Game) with the menus on the right.
# Refs: the fort, round 3's R3A (the frame and the goods column), the interface finish.
import os
here = os.path.dirname(os.path.abspath(__file__))

HEAD = ("A screenshot of the full game screen, 16:9, 1672 by 941 pixels, of a fantasy mercenary company management game: the company's "
        "home screen, its fort, painted side-on as a cutaway cross-section with its rooms open to the viewer. Autumn, mid-game, a company "
        "of about forty units. Three pictures are attached: the first is this game's fort, painted: the fort here is that fort, in that "
        "finish and tier, with its small-scale adult workers in the rooms and walkers on the walkways, four bays across, two storeys and a "
        "basement, slate roofs and an autumn sky. The second is an earlier draft of this very screen: keep its look, its thin bars and its "
        "see-through goods column at the left. The third is another screen of this game: take only its interface finish (dark oak, brass "
        "trim, cream parchment, painted anime icons, chips).\n\n"
        "The fort fills the whole screen edge to edge and runs under the interface; the interface stays thin, the fort is the screen.\n\n")

TOP = ("The top bar: a dark oak strip across the full width, 44 pixels tall, its blocks in a row, each a small painted icon, bold numbers, "
       "small words and, where said, a slim gauge under them:\n"
       "- the date: a small round medallion with \"14\" and a maple leaf, beside it \"Autumn, week 2\" and under it a row of tiny pips, "
       "one lit, and a small red chip with a plain round shield \"Raid in 2w\";\n"
       "- gold: a gold coin \"1,240\";\n"
       "- prestige: a small square violet badge \"3\", a violet diamond \"46\" with the small word \"free\", a small green up triangle \"4\", a tiny "
       "shield \"2/3\", a slim violet gauge under them with a tiny round medal near its end;\n"
       "- morale: a smiling face \"7.2\", a small arrow, \"7.5\", then a small green up arrow \"2 can level\", a slim yellow gauge under them;\n"
       "- manpower: two heads \"16 / 18\" and under it in small letters \"12 mercs, 8 thralls\";\n"
       "- terror: a dark chain link \"5.8\", a small arrow, \"5.6\", a small green up arrow \"1\", a slim dark red gauge;\n"
       "- control: a round iron seal \"12 / 9\";\n"
       "- captives: a shackle \"3 / 4\";\n"
       "- at the right end: two small warning chips, a bed \"2\" and a cracked heart \"1\", then a brass \"End Week\" button, then a small "
       "round gear button.\n")

BOTTOM = ("The bottom bar: a thin dark oak strip across the full width, 40 pixels tall, a row of tabs side by side, each a small painted "
          "icon and its word: a brass-lit \"Build\" with a trowel first, then \"Goods\", \"Quests\", \"Paper\", \"Map\", \"Market\", "
          "\"Roster\", \"Plan\", \"Items\", \"Relics\", \"Unknowns\", \"Report\".\n")

LAYERS = ("The layer switch: in the bottom-right corner, sitting on the bottom bar, four small round brass icon buttons in a row and nothing "
          "else: a house (Rooms){r}, a work glove (Jobs), a lever (Toggles), a trophy (Decorate).\n")

GOODS = ("The goods at the left, as in the second picture: under the top bar a slim column with no panel behind it, about 8% of the "
         "width, running down to the bottom bar, small type so about thirty rows fit: each row a small goods icon, its stock in bold "
         "white with a dark outline, and this week's change after it as a tiny green up triangle or red down triangle with a small "
         "number; group rows are a maker building's icon with the group's total, a few groups open with their goods under them slightly "
         "indented; the hides' number amber, the cheese's red; a slim scrollbar at the column's right edge. No names.\n")

UNITS = ("The units at the right: a slim column 10% of the width, from under the top bar down to just above the layer switch, a dark oak "
         "panel at 70% opacity: at its top a row of tiny icon filters (a helmet, an iron ring, a bed, a cracked heart, an up arrow) and a "
         "small sort button, and \"40\"; under it the units' square face portraits, two across, each about 64 pixels, grouped by where "
         "they work: a thin header row before each group with the room's small icon and its count (an anvil \"3\", a pot \"4\", a book "
         "\"2\", a sack \"5\"...); on each face only tiny marks: its level number at the bottom-left, a thin iron ring on the thralls, a "
         "tiny cracked heart on the hurt one, a tiny sleeping cap on the idle ones; a slim scrollbar at the right edge, the list running "
         "on below.\n")

V = {
 'R4A': HEAD + TOP + GOODS + UNITS + BOTTOM + LAYERS.format(r=', lit'),
 'R4B': HEAD + TOP + ("The full goods list is open at the left, opened from the \"Goods\" tab: a dark oak panel from under the top bar to "
         "the bottom bar, 36% of the width, over the fort's left side, the rest of the fort clear beside it: the heading \"Goods\", a small "
         "search field; then seventeen groups in three columns, each group headed by its maker building's small icon, under it that "
         "group's goods, each a row of a tiny icon, its stock and its weekly change as a tiny green up or red down triangle with a number, "
         "about 120 goods in all, packed tight; a few numbers amber and one red.\n") + UNITS + BOTTOM.replace('"Goods"', 'a lit "Goods"')
         + LAYERS.format(r=', lit'),
 'R4C': HEAD + TOP + GOODS +
        ("The units as cards along the bottom, like the card hand of Sultan's Game: a dark oak tray across the bottom of the screen, from "
         "the left edge to 88% of the width, 22% of the screen's height, holding a row of tall portrait cards side by side, each a "
         "parchment card with a brass rim: the unit's painted bust filling its top, its name under it in small bold letters, a level "
         "number in a corner and a tiny icon of where it works; eleven cards show, a small arrow button at each end of the row, the row "
         "scrolling on; a thrall's card with a thin iron ring at its corner, a hurt one with a cracked heart, two idle with a sleeping cap; "
         "the names \"Rusk\", \"Mira\", \"Hesk\", \"Ama\", \"Odo\", \"Nia\", \"Torv\", \"Tamsin\", \"Kell\", \"Dagna\", \"Pell\".\n"
         "The menus at the right: a column down the right edge, 6% of the width, from under the top bar to the card tray's top, of square "
         "painted icon buttons each with its word under it: a brass-lit \"Build\" with a trowel first, then \"Goods\", \"Quests\", "
         "\"Paper\", \"Map\", \"Market\", \"Roster\", \"Plan\", \"Items\", \"Relics\", \"Unknowns\", \"Report\".\n"
         "The layer switch: in the bottom-right corner, beside the card tray, four small round brass icon buttons in a 2 by 2 block: a "
         "house (Rooms, lit), a work glove (Jobs), a lever (Toggles), a trophy (Decorate).\n"),
}

TAIL = ("On the fort, at screen size: a small name plate at each room's top, \"Kitchen\", \"Smithy\", \"Dormitory\", \"Tavern\", "
        "\"Library\", \"Mess Hall\", \"Infirmary\", \"Scriptorium\", \"Warehouse\", \"Prison\", \"Training Pit\", \"Cellar\".\n\n"
        "Style: a polished Japanese mobile RPG interface over the painted fort; thin dark oak bars with brass trim; icons are small painted "
        "anime-finish pictures; every label horizontal and readable. Words appear only where given in quotation marks; small numbers on "
        "goods are fine. Every person is a grown adult with an adult face and build, the small figures and the portraits too. No cross "
        "shapes anywhere: no plus signs, no X marks, no crossed weapons, no swords with crossguards (racks hold "
        "axes and spears), no four-pane or cross-framed windows (round-arched single panes), no crossing bars on cells (upright bars only).\n")

if __name__ == '__main__':
    for k, body in V.items():
        s = body + TAIL
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))
