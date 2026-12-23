# E-0624 round 8 (pt 2077): the designer on round 7: B still pushed the screen aside instead of covering it; the cards' workplace as
# plain square icons (as in B), not round badges; the fort's walkways ("missing corridors"). Then a new screen: the early game, most
# menus locked, the top bar showing only what is relevant (no Control or captives yet).
# R8A: refs the fort, R7A (the screen the list lies over), the interface finish. R8B: refs the T1 fort (hold/final/mixed-T1), R7A, the finish.
import os, importlib.util
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('r6', os.path.join(here, 'make-r6.py')); r6 = importlib.util.module_from_spec(spec); spec.loader.exec_module(r6)

WALKS = ("Each storey of the fort has its walkway along its front, as in the first picture: a grey flagstone walkway on stone brackets "
         "with a boot-high stone balustrade, walkers on it, and the stone stair climbing between storeys; the rooms sit behind the "
         "walkways.\n")
ICONS = ("On each card the workplace is a plain small square painted icon (an anvil, a pot, a book, a sack, a hoe) on the portrait's "
         "bottom-right corner, with no round badge or ring behind it.\n")

A_HEAD = r6.HEAD.replace("The second is the previous draft of this very screen: keep its content, with the changes described here.",
    "The second is this very screen as it stands: keep all of it exactly, at full size and in place: the fort, the top bar, the icon "
    "menus, the layer switch and the two rows of cards stay where they are and as wide as they are. Nothing moves, shrinks or shifts to "
    "make room: the goods list described here is a layer lying ON TOP of that screen, covering what is under it.")
BIGA = ("The full goods list is open, lying on top of the screen like a sheet laid over it: its right edge at the screen's right edge, "
        "its left edge at 64% of the width, from under the top bar all the way down to the bottom of the screen; it covers the fort's "
        "right part and the right part of the two rows of cards, which run on underneath it, hidden (the cards to its left stay exactly "
        "as they were, and the cut is a clean vertical edge with the list's soft shadow on the cards). " + r6.BIG.split(", the fort clear beside it: ", 1)[1].replace(
        "on a dark see-through shade (black at about 60%)", "")
        )
BIGA = BIGA.replace("at its top the heading", "On a dark shade (black at about 75%), at its top the heading", 1)
R8A = (A_HEAD + r6.TOP + r6.MENUS.replace("The pointer rests on the trowel: that one button has slid out to the right as a small dark tab "
       "showing its word \"Build\" beside the icon; every other button is its icon alone.", "The ledger button is lit.") + r6.LAYERS.replace(
       "left of the goods", "left of the goods list") + r6.tray(2).replace("from the screen's left edge all the way to the goods column",
       "from the screen's left edge to the screen's right edge") + ICONS + BIGA + WALKS + r6.TAIL)

# The early game: a new company in week 2 of spring, the T1 fort with v5's opening buildings (Gate, Dormitory, Work Yard, War Room),
# four mercs, a few goods, most menus locked, the top bar with only the date, gold, prestige, morale and manpower.
B_HEAD = ("A screenshot of the full game screen, 16:9, 1672 by 941 pixels, of a fantasy mercenary company management game: the company's "
          "home screen, its fort, painted side-on as a cutaway cross-section, EARLY in the game: a new company in its second week, spring, "
          "a small timber fort. Three pictures are attached: the first is this game's fort at its first tier, painted: logs and shingle "
          "roofs, plain timber walkways with thin-post rails and wooden stairs, spring; the fort here is in that finish and tier, small and "
          "young: only four rooms built, two up and two on the ground, the rest of the plot open ground and a low bare stone foundation or two marking "
          "where rooms can go, with its small-scale adult workers in the rooms and walkers on the walkways. The second is the same screen "
          "later in the game: keep its interface exactly (its see-through bars, its icon menus, its layer switch, its goods column, its "
          "card tray and its card style), with only the differences described here. The third is another screen of this game: take only "
          "its icon and card finish.\n\n"
          "The fort fills the whole screen edge to edge and runs under the interface. No solid panels or wooden backdrops anywhere: every "
          "interface part sits straight on the painting, on at most a soft dark see-through shade, so the painting shows through.\n\n")
B_TOP = ("The top bar: across the full width, 44 pixels tall, on a soft dark see-through shade, holding only a few blocks, each a small "
         "painted icon and bold white numbers with a dark outline: the date, a small round medallion with a green sprout and \"Week 2\", "
         "and a small amber chip with a small banner icon \"Next: Bandits in 3 weeks\"; gold, a gold coin \"180\"; prestige, a small "
         "square violet badge \"1\" and a violet diamond \"3\" with a slim violet gauge; morale, a smiling face \"6.0\" with a slim yellow "
         "gauge; manpower, two heads \"4 / 6\". Nothing else: no chain, no seal, no shackle, the bar mostly empty between them; at its "
         "right end a brass \"End Week\" button and a small round gear button.\n")
B_MENUS = ("The menus at the left: the same very slim strip down the left edge of small square painted icon buttons with no words: a brass "
           "trowel (Build), a ledger (Goods), a pinned notice (Quests), a folded newspaper (Paper) and a rolled map (Map) bright and "
           "usable; under them the rest dimmed to dark grey silhouettes, each with a tiny brass padlock on its corner: a market awning, "
           "three heads, an hourglass, a satchel, an amphora, a hooded figure, a scroll. The pointer rests on the padlocked satchel: a "
           "small dark tab has slid out beside it reading \"Items: build a Warehouse\".\n")
B_LAYERS = ("The layer switch: at the top right of the fort, just under the top bar and left of the goods, four small round brass icon "
            "buttons in a row: a house (Rooms, lit), a work glove (Jobs), a lever (Toggles), a trophy (Decorate).\n")
B_GOODS = ("The goods at the right: the same slim column with no border, only a few rows near its top, the rest of the column empty "
           "painting: logs (wood) \"30\" with a tiny green up triangle \"4\", a lump of clay \"10\" up \"2\", a water bucket \"25\" up \"3\", "
           "a basket of vegetables \"35\" down \"5\", a sack of grain \"6\" down \"2\" with a tiny amber warning triangle. No names.\n")
B_TRAY = ("The units as cards along the bottom, one row from the screen's left edge, on a soft dark see-through shade: at the tray's left "
          "end the slim strip of controls (a small round button with an up chevron, a handle with a down chevron, tiny filter icons, the "
          "sort button with its leaf); then only four portrait cards side by side, the rest of the tray empty painting: \"Garlak\" "
          "level \"2\", a burly orc man in his thirties; \"Tibbi\" level \"1\", a grown catfolk woman in her twenties with a mature face "
          "and cat ears; \"Velir\" level \"2\", an elf man with mature features; \"Bren\" level \"1\", a human woman in her thirties. Each "
          "card a small parchment card with a brass rim, the painted head and shoulders, a small level badge on the portrait's bottom-left, "
          "a plain small square icon of where the unit works on its bottom-right (logs for the Work Yard, a bed for the Dormitory), the "
          "first name under the portrait, a small green leaf and a number under the name.\n")
B_FORT = ("On the fort, at screen size: a small name plate at each built room's top, \"Gate\", \"Dormitory\", \"Work Yard\", \"War "
          "Room\"; the open plots carry no plate.\n")
R8B = B_HEAD + B_TOP + B_MENUS + B_LAYERS + B_GOODS + B_TRAY + B_FORT + r6.TAIL.split("\n\n", 1)[1].replace(
      "(the smithy's wall racks hold axes, spears and hammers standing apart)", "") + "\n"

if __name__ == '__main__':
    for k, s in {'R8A': R8A, 'R8B': R8B}.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))
