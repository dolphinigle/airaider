# E-0624 round 5 (pt 2071): the designer on round 4 picks C (the units as cards at the bottom) with the goods and the menus swapped
# (menus at the left, goods at the right); the goods column smaller, no scrollbar, v5's out and shortage marks; the top bar without
# the pips, the next upcoming event instead of "Raid in 2w", Control named; the cards filterable and sortable like the quest selector
# (the sort's stat on the card, level and workplace on the face), collapsible; the full goods list only when expanded.
# Refs: the fort, R4C (the draft this refines), the interface finish.
import os
here = os.path.dirname(os.path.abspath(__file__))

HEAD = ("A screenshot of the full game screen, 16:9, 1672 by 941 pixels, of a fantasy mercenary company management game: the company's "
        "home screen, its fort, painted side-on as a cutaway cross-section with its rooms open to the viewer. Autumn, mid-game, a company "
        "of about forty units. Three pictures are attached: the first is this game's fort, painted: the fort here is that fort, in that "
        "finish and tier, with its small-scale adult workers in the rooms and walkers on the walkways, four bays across, two storeys and a "
        "basement, slate roofs and an autumn sky. The second is the previous draft of this very screen: keep its look, its top bar and "
        "its card tray, with the changes described here (the menus now on the left, the goods now on the right). The third is another "
        "screen of this game: take only its interface finish (dark oak, brass trim, cream parchment, painted anime icons, chips).\n\n"
        "The fort fills the whole screen edge to edge and runs under the interface; the interface stays thin, the fort is the screen.\n\n")

TOP = ("The top bar: a dark oak strip across the full width, 44 pixels tall, its blocks in a row, each a small painted icon, bold numbers "
       "and small words, a slim gauge under some:\n"
       "- the date: a small round medallion with a maple leaf and \"Week 14\", and beside it a small amber chip, the next thing coming, "
       "with a small banner icon \"Next: Raid in 2 weeks\";\n"
       "- gold: a gold coin \"1,240\";\n"
       "- prestige: a small square violet badge \"3\", a violet diamond \"46\" with the small word \"free\", a slim violet gauge under it;\n"
       "- morale: a smiling face \"7.2\", a small arrow, \"7.5\", a small green up arrow \"2\", a slim yellow gauge under them;\n"
       "- manpower: two heads \"16 / 18\" and under it in small letters \"12 mercs, 8 thralls\";\n"
       "- terror: a dark chain link \"5.8\", a small arrow, \"5.6\", a slim dark red gauge;\n"
       "- control: a round iron seal, the small word \"Control\" and \"12 / 9\";\n"
       "- captives: a shackle \"3 / 4\";\n"
       "- at the right end: two small warning chips, a bed \"2\" and a cracked heart \"1\", then a brass \"End Week\" button, then a small "
       "round gear button.\n")

MENUS = ("The menus at the left: a column down the left edge, 5% of the width, from under the top bar down to the card tray, of square "
         "painted icon buttons each with its one word under it, stacked tight: a brass-lit \"Build\" with a trowel first, then \"Goods\", "
         "\"Quests\", \"Paper\", \"Map\", \"Market\", \"Roster\", \"Plan\", \"Items\", \"Relics\", \"Unknowns\", \"Report\".\n")

GOODS = ("The goods at the right: a slim column down the right edge with no panel behind it, only 6% of the width, from under the top "
         "bar down to the layer switch, small tight type so about thirty rows fit, and no scrollbar: each row a small goods icon, its "
         "stock in bold white with a dark outline, then this week's change as a tiny green up triangle or red down triangle with a small "
         "number, and at the row's end a mark only where needed: a tiny amber warning triangle (shortage: not enough for this week) or a "
         "tiny red no-entry sign, a red circle with one bar (out: none left), its number red; group rows are a maker building's icon with "
         "the group's total, two groups open with their goods under them slightly indented; two rows carry the amber triangle and one the "
         "red sign. No names.\n")

TRAY = ("The units as cards along the bottom: a dark oak tray across the bottom of the screen, from the left edge to 88% of the width, "
        "about 20% of the screen's height. At the tray's top edge a slim header row: at its left a small handle tab with a down-pointing "
        "chevron (collapse the tray), then a row of tiny round filter icons with no words, any number lit at once: a helmet (mercs) lit, "
        "an iron ring (thralls) lit, a bed (idle), a cracked heart (hurt), an up arrow (can level), a shield, a bow, a flame, a green "
        "leaf; then one small sort button showing three stacked bars of falling length and a small green leaf with the word \"Nature\" "
        "(sorted by the Nature skill); then \"40\". Under the header a row of smaller portrait cards side by side, thirteen showing, a "
        "small arrow button at each end of the row, the row scrolling on: each card a parchment card with a brass rim, the unit's painted "
        "head and shoulders filling it, on the portrait's bottom-left corner a small level badge with the level number, on its "
        "bottom-right corner a tiny round badge with the icon of where the unit works (an anvil, a pot, a book, a sack, a hoe), the first "
        "name in small bold letters under the portrait, and under the name the sort's stat: a small green leaf and the unit's Nature "
        "level, the cards in falling order: \"Rusk\" leaf \"9\", \"Nia\" \"8\", \"Hesk\" \"7\", \"Ama\" \"7\", \"Pell\" \"6\", \"Mira\" "
        "\"6\", \"Odo\" \"5\", \"Torv\" \"5\", \"Dagna\" \"4\", \"Tamsin\" \"4\", \"Kell\" \"3\", \"Garrow\" \"3\", \"Bram\" \"2\"; a "
        "thrall's card (Pell, Dagna) with a thin iron ring at its top corner, Bram's greyed with a tiny cracked heart, Kell's with a tiny "
        "sleeping cap.\n")

TRAY_SHUT = ("The units' card tray is collapsed: only its slim header row remains along the bottom edge, 30 pixels tall, from the left "
             "edge to 88% of the width: the small handle tab with an up-pointing chevron (open the tray), the tiny filter icons, the sort "
             "button with its leaf and \"Nature\", and \"40\"; the fort shows down to it.\n")

LAYERS = ("The layer switch: in the bottom-right corner, four small round brass icon buttons in a 2 by 2 block and nothing else: a house "
          "(Rooms, lit), a work glove (Jobs), a lever (Toggles), a trophy (Decorate).\n")

BIG = ("The full goods list is expanded at the right, opened from the goods column's small expand arrow (or the \"Goods\" menu button, "
       "lit): a dark oak panel from under the top bar down to the layer switch, 34% of the width, over the fort's right side, the rest "
       "of the fort clear beside it: the heading \"Goods\", a small search field and a small collapse arrow; then seventeen groups in "
       "three columns, each group headed by its maker building's small icon and its total, under it that group's goods, each a row of a "
       "tiny icon, its stock and its weekly change as a tiny green up or red down triangle with a number, and the amber shortage triangle "
       "or red no-entry sign where needed; about 120 goods in all, packed tight; no scrollbar, no names.\n")

TAIL = ("On the fort, at screen size: a small name plate at each room's top, \"Kitchen\", \"Smithy\", \"Dormitory\", \"Tavern\", "
        "\"Library\", \"Mess Hall\", \"Infirmary\", \"Scriptorium\", \"Warehouse\", \"Prison\", \"Training Pit\", \"Cellar\".\n\n"
        "Style: a polished Japanese mobile RPG interface over the painted fort; thin dark oak bars with brass trim; icons are small painted "
        "anime-finish pictures; every label horizontal and readable. Words appear only where given in quotation marks; small numbers on "
        "goods are fine. Every person is a grown adult with an adult face and build, the small figures and the portraits too. No cross "
        "shapes anywhere: no plus signs, no X marks, no crossed weapons or tools (no crossed pickaxe and hammer), no swords with "
        "crossguards (the smithy racks hold axes and spears standing apart), no four-pane or cross-framed windows (round-arched single "
        "panes), no crossing bars on cells (upright bars only).\n")

V = {
 'R5A': HEAD + TOP + MENUS + GOODS + TRAY + LAYERS,
 'R5B': HEAD + TOP + MENUS.replace('then "Goods"', 'then a lit "Goods"') + BIG + TRAY_SHUT + LAYERS,
}

if __name__ == '__main__':
    for k, body in V.items():
        s = body + TAIL
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))

# The designer (after round 4): "i just noticed, the goods in B some are very off? like prison has gag and blindfold lol": the model
# invents goods when none are named. R5A2 and R5B2 name v5's real goods (goods-v5.txt: 122 goods in 17 maker groups) as icons to draw.
GROUPS = [l.split(': ') for l in open(os.path.join(here, 'goods-v5.txt')).read().strip().split('\n')]
GLIST = '; '.join(f"{g}: {gs}" for g, gs in GROUPS)
GOODS2 = GOODS.replace("group rows are a maker building's icon with the group's total, two groups open with their goods under them slightly "
                       "indented; two rows carry the amber triangle and one the red sign.",
    "group rows are a maker building's icon with the group's total (a wheat sheaf for the Farm, a cow for the Pasture, a bow for the "
    "Hunter's Lodge, logs for the Work Yard, a pickaxe for the Mine, a saw for the Workshop, a spool for the Tailor, an anvil for the "
    "Smithy, a flask for the Alchemy Lab, a mortar for the Apothecary, a pot for the Kitchen, a barrel for the Brewery, a candle for the "
    "Shrine, a crystal for the Mage Tower, a quill for the Scriptorium, a paintbrush for the Atelier); two groups open with their goods "
    "under them slightly indented: the Kitchen's bread, cheese (the red no-entry sign, \"0\"), meal, soup, jerky, and the Smithy's iron, "
    "steel, iron tools (the amber triangle), chains, armour; one more amber triangle on the hides under the closed bow group.")
assert GOODS2 != GOODS
BIG2 = BIG.replace("then seventeen groups in three columns, each group headed by its maker building's small icon and its total, under it "
                   "that group's goods,",
    "then seventeen groups in three columns, each group headed by its maker building's small icon and its total, under it that group's "
    "goods, exactly these goods, each drawn as its own small icon (these words only say what each icon shows; no names are printed): "
    + GLIST + "; each good")
BIG2 = BIG2.replace("each good each a row of", "each a row of")
assert BIG2 != BIG
V2 = {'R5A2': HEAD + TOP + MENUS + GOODS2 + TRAY + LAYERS,
      'R5B2': HEAD + TOP + MENUS.replace('then "Goods"', 'then a lit "Goods"') + BIG2 + TRAY_SHUT + LAYERS}
if __name__ == '__main__':
    for k, body in V2.items():
        s = body + TAIL
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))
