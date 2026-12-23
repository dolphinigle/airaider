# E-0624 round 6 (pt 2074): the designer on round 5: the menus icon-only, a hovered one extending with its word; the layer switch at the
# top right of the fort under the top bar, so the goods column runs all the way down; the cards from the left edge; the filters at
# the tray's left, not above it; no backdrops, transparent or darkened (the top bar too); an alt with two rows of cards and an
# expand up/down button. Refs: the fort, R5A2 (the draft this refines), the interface finish. v5's real goods from make-r5.
import os
here = os.path.dirname(os.path.abspath(__file__))

HEAD = ("A screenshot of the full game screen, 16:9, 1672 by 941 pixels, of a fantasy mercenary company management game: the company's "
        "home screen, its fort, painted side-on as a cutaway cross-section with its rooms open to the viewer. Autumn, mid-game, a company "
        "of about forty units. Three pictures are attached: the first is this game's fort, painted: the fort here is that fort, in that "
        "finish and tier, with its small-scale adult workers in the rooms and walkers on the walkways, four bays across, two storeys and a "
        "basement, slate roofs and an autumn sky. The second is the previous draft of this very screen: keep its content, with the changes "
        "described here. The third is another screen of this game: take only its icon and card finish (painted anime icons, brass trim).\n\n"
        "The fort fills the whole screen edge to edge and runs under the interface. No solid panels or wooden backdrops anywhere: every "
        "interface part sits straight on the painting, on at most a soft dark see-through shade (black at about 40%, fading out at its "
        "edges), so the painting shows through behind the top bar, the goods, the cards and the menus.\n\n")

TOP = ("The top bar: across the full width, 44 pixels tall, on a soft dark see-through shade fading downward, the sky showing through; its "
       "blocks in a row, each a small painted icon, bold white numbers with a dark outline and small words, a slim gauge under some:\n"
       "- the date: a small round medallion with a maple leaf and \"Week 14\", and beside it a small amber chip with a small banner icon "
       "\"Next: Raid in 2 weeks\";\n"
       "- gold: a gold coin \"1,240\";\n"
       "- prestige: a small square violet badge \"3\", a violet diamond \"46\" with the small word \"free\", a slim violet gauge;\n"
       "- morale: a smiling face \"7.2\", a small arrow, \"7.5\", a small green up arrow \"2\", a slim yellow gauge;\n"
       "- manpower: two heads \"16 / 18\" and under it in small letters \"12 mercs, 8 thralls\";\n"
       "- terror: a dark chain link \"5.8\", a small arrow, \"5.6\", a slim dark red gauge;\n"
       "- control: a round iron seal, the small word \"Control\" and \"12 / 9\";\n"
       "- captives: a shackle \"3 / 4\";\n"
       "- at the right end: two small warning chips, a bed \"2\" and a cracked heart \"1\", a brass \"End Week\" button, a small round "
       "gear button.\n")

MENUS = ("The menus at the left: a very slim strip down the left edge, from under the top bar to just above the card tray, only 2.6% of "
         "the width, of small square painted icon buttons alone with no words, stacked tight on the painting: a brass trowel (Build) "
         "first, then a ledger (Goods), a pinned notice (Quests), a folded newspaper (Paper), a rolled map (Map), a market awning (Market), "
         "three heads (Roster), an hourglass (Plan), a satchel (Items), an amphora (Relics), a hooded figure (Unknowns), a scroll (Report). "
         "The pointer rests on the trowel: that one button has slid out to the right as a small dark tab showing its word \"Build\" beside "
         "the icon; every other button is its icon alone.\n")

LAYERS = ("The layer switch: at the top right of the fort, just under the top bar and left of the goods, four small round brass icon "
          "buttons in a row and nothing else: a house (Rooms, lit), a work glove (Jobs), a lever (Toggles), a trophy (Decorate).\n")

def goods(bottom):
    return ("The goods at the right: a slim column down the right edge, only 6% of the width, from under the top bar all the way down to "
            + bottom + ", on a soft dark see-through shade, small tight type so about thirty-five rows fit, no scrollbar: each row a small "
            "goods icon, its stock in bold white with a dark outline, then this week's change as a tiny green up triangle or red down "
            "triangle with a small number, and at the row's end a mark only where needed: a tiny amber warning triangle (shortage) or a "
            "tiny red no-entry sign, a red circle with one bar (out), its number red; group rows are a maker building's icon with the "
            "group's total (a wheat sheaf for the Farm, a cow for the Pasture, a bow for the Hunter's Lodge, logs for the Work Yard, a "
            "pickaxe for the Mine, a saw for the Workshop, a spool for the Tailor, an anvil for the Smithy, a flask for the Alchemy Lab, a "
            "mortar for the Apothecary, a pot for the Kitchen, a barrel for the Brewery, a candle for the Shrine, a crystal for the Mage "
            "Tower, a quill for the Scriptorium, a paintbrush for the Atelier); two groups open with their goods under them slightly "
            "indented: the Kitchen's bread, cheese (the red no-entry sign, \"0\"), meal, soup, jerky, and the Smithy's iron, steel, iron "
            "tools (the amber triangle), chains, armour; one more amber triangle on the hides under the closed bow group. No names.\n")

CARDS1 = [("Rusk", "9"), ("Nia", "8"), ("Hesk", "7"), ("Ama", "7"), ("Pell", "6"), ("Mira", "6"), ("Odo", "5"), ("Torv", "5"),
          ("Dagna", "4"), ("Tamsin", "4"), ("Kell", "3"), ("Garrow", "3"), ("Bram", "2"), ("Sigrid", "2")]
CARDS2 = [("Vosk", "2"), ("Lene", "2"), ("Brann", "1"), ("Ysolde", "1"), ("Corr", "1"), ("Halla", "1"), ("Fenn", "1"), ("Iska", "1"),
          ("Marro", "0"), ("Tova", "0"), ("Durn", "0"), ("Wenna", "0"), ("Ost", "0"), ("Rhea", "0")]
row = lambda cs: ', '.join(f'"{n}" "{v}"' for n, v in cs)

def tray(rows):
    h = "20%" if rows == 1 else "36%"
    cards = (f"one row of fourteen portrait cards side by side, in falling order: {row(CARDS1)}" if rows == 1 else
             f"two rows of fourteen portrait cards each, in falling order, the top row {row(CARDS1)}, the bottom row {row(CARDS2)}")
    btn = ("a small round button with an up-pointing chevron (show two rows)" if rows == 1 else
           "a small round button with a down-pointing chevron (back to one row)")
    return ("The units as cards along the bottom: from the screen's left edge all the way to the goods column, " + h + " of the screen's "
            "height, on a soft dark see-through shade fading upward, the fort's basement showing through above and between the cards. "
            "At the tray's left end, not above it, a slim vertical strip of controls stacked: " + btn + ", a small handle with a down "
            "chevron (collapse the tray), then tiny round filter icons with no words, any number lit at once: a helmet (mercs) lit, an "
            "iron ring (thralls) lit, a bed (idle), a cracked heart (hurt), an up arrow (can level), a shield, a bow, a flame, a green "
            "leaf; then one small sort button with three stacked bars of falling length and a small green leaf (sorted by the Nature "
            "skill), and \"40\". Right of that strip, " + cards + "; a small arrow at the row's right end, the row scrolling on. Each card "
            "a small parchment card with a brass rim: the unit's painted head and shoulders filling it, on the portrait's bottom-left a "
            "small level badge with a number, on its bottom-right a tiny round badge with the icon of where the unit works (an anvil, a "
            "pot, a book, a sack, a hoe), the first name in small bold letters under the portrait, then a small green leaf and the "
            "unit's Nature level; the thralls' cards (Pell, Dagna, Vosk, Corr, Ost) with a thin iron ring at a top corner, Bram's greyed "
            "with a tiny cracked heart, Kell's with a tiny sleeping cap.\n")

TAIL = ("On the fort, at screen size: a small name plate at each room's top, \"Kitchen\", \"Smithy\", \"Dormitory\", \"Tavern\", "
        "\"Library\", \"Mess Hall\", \"Infirmary\", \"Scriptorium\", \"Warehouse\", \"Prison\", \"Training Pit\", \"Cellar\".\n\n"
        "Style: a polished Japanese mobile RPG interface laid straight over the painted fort; icons are small painted anime-finish "
        "pictures; every label horizontal and readable, white with a dark outline where it sits on the painting. Words appear only where "
        "given in quotation marks; small numbers on goods are fine. Every person is a grown adult with an adult face and build, the small "
        "figures and the portraits too. No cross shapes anywhere: no plus signs, no X marks, no crossed weapons or tools, no swords at all "
        "(the smithy's wall racks hold axes, spears and hammers standing apart), no four-pane or cross-framed windows (round-arched single "
        "panes), no crossing bars on cells (upright bars only).\n")

V = {'R6A': HEAD + TOP + MENUS + LAYERS + goods("the bottom of the screen") + tray(1) + TAIL,
     'R6B': HEAD + TOP + MENUS.replace("to just above the card tray", "to just above the card tray, now shorter") + LAYERS
            + goods("the bottom of the screen") + tray(2) + TAIL}

if __name__ == '__main__':
    for k, s in V.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))

# The designer, during round 6: "the goods large menu is good just align them properly". R6C: R5B2's expanded list in the new frame,
# laid out on a strict grid.
GROUPS = [l.split(': ') for l in open(os.path.join(here, 'goods-v5.txt')).read().strip().split('\n')]
GLIST = '; '.join(f"{g}: {gs}" for g, gs in GROUPS)
BIG = ("The full goods list is expanded at the right, opened from the goods column (the ledger button in the menus is lit): from under "
       "the top bar down to the bottom of the screen, 36% of the width, over the fort's right side on a dark see-through shade (black at "
       "about 60%), the fort clear beside it: at its top the heading \"Goods\", a small search field and a small collapse arrow. Then the "
       "seventeen groups laid out on a strict, tidy grid: three equal columns, every group a block of the same width, the blocks in each "
       "column stacked with equal gaps, every block's header on one line (its maker building's small icon, then the group's total, "
       "right-aligned), every good one row of the same height, and inside every block the same three aligned columns: the icon at the "
       "left edge, the stock right-aligned in one column, the weekly change (a tiny green up or red down triangle and a number) "
       "right-aligned in the next, and a narrow last column for the marks (the tiny amber warning triangle or the red no-entry sign, "
       "only where needed). The goods, in groups, exactly these, each drawn as its own small icon (these words only say what each icon "
       "shows; no good's name is printed): " + GLIST + ". The headers' group names may be printed small beside their icons.\n")
V['R6C'] = HEAD + TOP + MENUS.replace("The pointer rests on the trowel: that one button has slid out to the right as a small dark tab "
    "showing its word \"Build\" beside the icon; every other button is its icon alone.", "The ledger button is lit.") + LAYERS.replace("left of the goods", "left of the goods list") + BIG + \
    tray(1).replace("from the screen's left edge all the way to the goods column", "from the screen's left edge to the goods list") + TAIL

if __name__ == '__main__':
    s = V['R6C']; open(os.path.join(here, 'prompts', 'R6C.txt'), 'w').write(s); print('R6C', len(s))
