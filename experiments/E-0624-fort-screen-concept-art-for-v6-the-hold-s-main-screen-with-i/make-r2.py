# E-0624 round 2 (pt 2064): the designer: "theres way too many wasted space esp on left and right ... we have over 100 goods
# ... the right side also have a lot of wasted space in the cards" and "you are almost copying v5 ui right? i think you should start
# fresh by designing several / just do it quick and dirty first / we want to get ptions". Six fresh whole-screen designs, short prompts,
# no prompt readers (quick and dirty), the same fort and refs as round 1. v5 has 122 goods in 17 maker groups.
# Then (same message run): "i would put the menus like quests etc a the bottom of the screen for starters, alongside new building
# (which is just BUILD)", "and put the view control on the bottom right", "like in Civilization UI." So every design shares one frame:
# the numbers in a slim top bar, the menu links along the bottom with Build among them, the view controls in the bottom-right corner.
import os
here = os.path.dirname(os.path.abspath(__file__))

HEAD = ("A screenshot of the full game screen, 16:9, of a fantasy mercenary company management game: the company's home screen, its "
        "fort, painted side-on as a cutaway cross-section with its rooms open to the viewer. Autumn, mid-game: about twenty units "
        "(mercs and thralls) and over a hundred kinds of goods. Two pictures are attached: the first is this game's fort, painted; the "
        "fort on this screen is that fort, in that finish and tier, with its small-scale adult workers in the rooms and walkers on the "
        "walkways. The second is another screen of this game: take its interface style (cream parchment panels, dark oak frames, brass "
        "trim, painted anime icons, chips) from it, not its layout.\n\n"
        "The design goal: no wasted space. Every panel is dense and compact, icons small and packed tight, no empty margins, so the fort "
        "gets most of the screen.\n\n")

FRAME = ("The frame every design shares, like a Civilization strategy game's interface: (1) a slim dark oak bar across the very top, "
         "about 5% tall, with the company's numbers in a row: " + "gold \"1,240\", prestige \"46\", morale \"7.2\", terror \"5.8\", "
         "manpower \"16 / 18\", captives \"3 / 4\", the date \"Week 14\" with a small maple leaf, and at its right end a large glowing "
         "brass \"End Week\" button. (2) The menu links along the bottom edge of the screen, in a row of square painted icon buttons "
         "each with its one-word name under it: a large brass \"Build\" button with a trowel first, then a pinned notice \"Quests\", a "
         "folded newspaper \"Paper\", a rolled map \"Map\", a market awning \"Market\", three heads \"Roster\", an hourglass \"Plan\", "
         "a satchel \"Items\", an amphora \"Relics\", a hooded figure \"Unknowns\", a scroll \"Report\". (3) The view controls in the "
         "bottom-right corner as one compact brass-framed cluster, like the corner where a strategy game keeps its minimap and lens "
         "buttons: a small overview of the whole fort as a tiny map with a frame showing the part in view, and around it small round "
         "buttons: the layers, a house (Rooms, lit), a work glove (Jobs), a lever (Toggles), a trophy (Decorate); an eye (fade the front), "
         "a tag (labels), and a zoom slider with a round knob.\n\n")

DATA = ("The company's numbers, each a small painted icon and a bold number: gold \"1,240\", prestige \"46\", morale \"7.2\", terror "
        "\"5.8\", manpower \"16 / 18\", captives \"3 / 4\", the date \"Week 14\" with a small maple leaf, and a large glowing brass "
        "\"End Week\" button.")
MENUS = ("The menu links, small painted icons: a pinned notice (Quests), a folded newspaper (Paper), a rolled map (Map), a market awning "
         "(Market), three heads (Roster), an hourglass (Plan), a satchel (Items), an amphora (Relics), a hooded figure (Unknowns), a "
         "scroll (Report).")
LAYERS = ("The fort's layer switch: five small icon tabs, a house (Rooms, lit), a work glove (Jobs), a lever (Toggles), a trowel (Build), "
          "a trophy (Decorate).")
GOODSGRID = ("about 120 tiny goods icons (grain, eggs, fish, clay, ore, planks, hats, iron, oil, bandages, bread, beer, candles, mana "
             "crystals, books, pottery and many more), each with a tiny number of one to three digits under it, packed edge to edge in "
             "a tight grid, grouped into blocks by thin coloured bands, a few numbers amber (short) and one red (out)")
FACES = ("about twenty small square face portraits of the company's units packed edge to edge with no names and no bars: each face "
         "carries only tiny marks on its corners (a level number at the bottom-left, a tiny icon of its workplace at the bottom-right; "
         "a thin iron ring on the thralls' faces; one face greyed with a cracked heart; two with a tiny sleeping cap)")

V = {
 'R2A': ("Design A, \"the ledger book\": the left 28% of the screen, between the top bar and the bottom row of menus, is an open "
         "leather-bound ledger book lying against the screen's edge, its two pages full: the left page \"Goods\", " + GOODSGRID + "; the "
         "right page \"Company\", " + FACES + ", five across. The fort fills the rest."),
 'R2B': ("Design B, \"bottom console\": a dark oak console across the bottom 24% of the screen in three parts: at the left the goods, "
         + GOODSGRID + ", with small category tabs above them; in the middle the selected room (the Smithy): its picture small, its "
         "workers' faces, what it makes, an upgrade button; then the units, " + FACES + ", in three rows; the menu row runs along the "
         "console's bottom edge and the view-control cluster sits at its right end. The fort fills the whole screen above the console, "
         "edge to edge."),
 'R2C': ("Design C, \"the fort is the goods list\": no goods panel. Every room of the fort carries its own goods: under each room's "
         "name plate a small row of the icons of the goods that room makes, each with its stock number (the Kitchen bread, soup, cheese; "
         "the Smithy iron, steel, tools; the Farm grain, flax, fruit), so the fort itself is the stock list. A thin red ribbon under the "
         "top bar at the centre lists only the goods running short, three small icons with amber and red numbers. The units as one slim "
         "column of " + FACES + ", two across, along the right edge, 9% of the width, ending above the view-control cluster."),
 'R2D': ("Design D, \"drawers\": the fort fills the whole screen. The goods in a pull-out drawer half open from the left edge, 16% "
         "wide: " + GOODSGRID + ", five columns. The units in a pull-out drawer from the right edge, 11% wide, ending above the "
         "view-control cluster: " + FACES + ", three across. Each drawer has a small handle tab to close it."),
 'R2E': ("Design E, \"pinned goods and a full ledger\": the fort fills the whole screen. In the top bar, after the company's numbers, "
         "the goods the player pinned: eight small goods icons with numbers. Over the fort's left side a large semi-transparent "
         "parchment overlay is open: the full goods ledger, " + GOODSGRID + ", eight columns, with a small search field and category tabs "
         "on top and a pin icon on each pinned good, as if the player pressed the goods button to look; the fort shows dimmed behind it. "
         "The units as one slim column of " + FACES + ", two across, along the right edge, ending above the view-control cluster."),
 'R2F': ("Design F, \"side rails\": two very slim rails of icons only. The left rail, 6% wide, is the goods by group: one icon per "
         "maker building (seventeen: a wheat sheaf, a cow, a bow, logs, a pickaxe, a saw, a spool, an anvil, a flask, a mortar, a pot, a "
         "barrel, a candle, a crystal, a quill, a paintbrush, a box), each with its group's total; one of them, the anvil, is open as a "
         "flyout card beside the rail showing its ten goods in a 5 by 2 grid with numbers. The right rail, 6% wide, is " + FACES + ", "
         "one column of small faces running down, scrolling, ending above the view-control cluster. The fort fills everything between."),
}

STYLE = ("\n\nStyle: a polished Japanese mobile RPG interface over a painted fort; cream parchment panels with thin dark oak frames and "
         "brass trim; icons are small painted anime-finish pictures; every label horizontal and readable. Words appear only where given "
         "in quotation marks here; small numbers on goods and faces are fine. Every person is a grown adult with an adult face and build, "
         "the small figures too. No cross shapes anywhere: no plus signs, no X marks, no crossed weapons, no swords with crossguards, no "
         "four-pane windows, no crossing bars.")

if __name__ == '__main__':
    for k, body in V.items():
        s = HEAD + FRAME + body + STYLE + "\n"
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))
