# E-0624 round 1: the fort screen (the hold's main screen) for v6, three layouts of one screen.
# The content is v5's base screen (v5/src/web/hold/Hold.tsx, shell.tsx TopBar and ResourcePanel, tray/Tray.tsx), the designer's
# key points ("datas at the top, links to various menus, list of goods, ui for fort like switching layers, and units list"), the
# Hold concept art (hold/detail-1-zoom-2x3-mixed-T3.jpg as the fort) and the accepted screen finals' interface style (quest-2-assignment).
# The three differ only in where the menu links and the layer switch sit. Writes prompts/F1A.txt, F1B.txt, F1C.txt.
import os
here = os.path.dirname(os.path.abspath(__file__))

HEAD = ("A screenshot of the full game screen, 16:9, of a fantasy mercenary company management game: the company's home screen, its "
        "fort. The fort is painted side-on as a cross-section, its rooms open to the viewer like a doll's house, and fills the whole screen "
        "behind the interface; the interface panels float over it. It is autumn, week 14, mid-game: the company is twelve mercs and "
        "eight thralls.\n\n"
        "Three pictures are attached. The first is this game's fort, painted: the fort on this screen is exactly that fort, in that "
        "finish and that tier (dressed stone, round arches, slate roofs, grey flagstone walkways on stone brackets, stone balustrades and "
        "stairs, blue banners with a silver stag), with its rooms, the little workers in them and the walkers on the walkways; take it "
        "whole. The second is another screen of this game: take its interface style, its panels, chips, icons and its unit selector's "
        "cards from it, not its content. The third is a character sprite sheet from this game: every little figure in the fort is drawn "
        "in exactly that sprite style, super-deformed anime figures about 2.5 heads tall with bold dark outlines and clean cel shading, "
        "grown adults with adult faces; take only the drawing style from it.\n\n")

FORT = ("The fort, behind everything: the view shows three bays across and three storeys deep, centred between the side panels: the "
        "upper storey (Kitchen, Smithy, Dormitory, as in the first picture), the ground storey under it (Library, Mess Hall, Infirmary, as in "
        "the first picture), and, under the grass line of the ground, one basement storey dug into brown earth and rock (Warehouse with "
        "crates and sacks, Prison with cells behind upright iron bars, only vertical bars and no cross rails, and a captive in a linen smock, Training Pit with a plain round straw bale on an upright pole, with no arms), its rooms lit by "
        "lanterns. Above the upper storey the slate roofs with the blue stag banners and an autumn sky; the fort runs on past the screen's "
        "left and right edges, more rooms half hidden behind the side panels; autumn trees in orange and red stand beyond it, leaves "
        "drifting. Little workers at work in every room, walkers on the walkways, the stone stair in front of the left bay.\n"
        "Over each room, at screen size: a small parchment name plate at the room's top centre with the room's painted icon and its name, "
        "\"Kitchen\", \"Smithy\", \"Dormitory\", \"Library\", \"Mess Hall\", \"Infirmary\", \"Warehouse\", \"Prison\", \"Training Pit\"; and on "
        "some rooms one small chip at the room's bottom-left corner, what it makes this week, an icon and a number: the Kitchen a loaf of "
        "bread \"18\", the Smithy an iron ingot \"6\", the Library a blue gem \"4\", the Dormitory a bed \"9/10\"; on the Smithy's bottom-"
        "right corner a small gold badge with an arrow pointing up and \"1\" (an upgrade can be bought); on the Training Pit's bottom-right "
        "corner a small grey badge with a sleeping cap (idle: nobody works here). The plates and chips are small, so the rooms read through "
        "them.\n\n")

TOP = ("The top bar, a dark oak strip across the whole top of the screen, 0% to 7% of the height, its blocks in a row from left to right, "
       "each block a small icon, a bold number and, where said, a slim gauge under it:\n"
       "- the company: a small blue banner with a silver stag and \"The Grey Lanterns\" in bold serif;\n"
       "- the date: a small autumn maple leaf, \"Week 14\" in bold, a thin row of twelve tiny pips under it, the fourth lit, and beside it a "
       "small red chip with a shield and \"Raid 2w\" (the next threat in two weeks);\n"
       "- gold: a plain gold coin \"1,240\";\n"
       "- prestige: a small square violet badge \"3\" (the prestige tier), a violet diamond \"46\" with the small word \"free\", a slim violet "
       "gauge under them with a tiny gift box at a mark near its end;\n"
       "- morale: a smiling face \"7.2\" with a small green arrow pointing up and \"2\", a slim yellow gauge under it;\n"
       "- terror: a dark iron chain link \"5.8\", a slim dark red gauge under it;\n"
       "- manpower: two small heads \"16 / 18\" and under it in small letters \"12 mercs, 8 thralls\";\n"
       "- control: a small iron padlock \"12 / 9\";\n"
       "- captives: an iron shackle \"3/4\";\n"
       "- at the right end, apart from the rest: two small warning chips, a bed with \"2\" (two units idle) and a cracked red heart with "
       "\"1\" (one hurt), then a large glowing brass button \"End Week\", then a small round gear button (settings).\n\n")

GOODS = ("The goods list at the left, from 0.8% to 14% of the width and 9% to 97% of the height, one tall floating panel: at its top the "
         "heading \"Goods\" with a small ledger icon. Under it one row per group, each group named after the building that makes its goods "
         "and shown by that building's painted icon alone, with no word: a coloured band at the row's left edge in the group's colour, the "
         "icon, the group's total in bold, then this week's change as a small green triangle pointing up or red triangle pointing down "
         "with a number, then a small arrow at the right end. Two groups are open, their goods listed under them, each good a painted "
         "icon, its stock in bold and its change. Top to bottom:\n"
         "- a sheaf of wheat (Farm), orange band, open: a sack of grain \"64\" up \"6\", a basket of vegetables \"38\" down \"2\";\n"
         "- a cow's head (Pasture), blue band, \"41\" up \"3\";\n"
         "- a hunting bow (Hunter's Lodge), green band, \"27\" down \"1\", and under it, on its own though the group is closed, the one "
         "good that is short: a folded animal hide \"2\" down \"4\" with a small amber warning triangle, its number amber;\n"
         "- a stack of logs (Work Yard), violet band, \"120\" up \"8\";\n"
         "- a pickaxe (Mine), red band, \"55\" up \"5\";\n"
         "- a saw (Workshop), teal band, \"23\" up \"1\";\n"
         "- a spool of thread (Tailor), mustard band, \"17\" down \"1\";\n"
         "- an anvil (Smithy), orange band, open: an iron ingot \"12\" down \"3\", a steel bar \"4\" up \"1\";\n"
         "- a cooking pot (Kitchen), blue band, \"30\" up \"2\", and under it the one good that is out: a round cheese \"0\" in red with a "
         "small red no-entry sign (a red circle with one bar across it);\n"
         "- a barrel (Brewery), green band, \"9\" down \"1\".\n"
         "Every row the same height, the numbers in one column.\n\n")

UNITS = ("The units list at the right, from 81% to 99.2% of the width and 9% to 97% of the height, one tall floating panel, the game's "
         "own unit selector used on every screen, as in the second picture:\n"
         "- its filter row at the top: round icon toggles with no words, any number lit at once: a small helmet (mercs), an iron neck ring "
         "(thralls), a bed (idle), a cracked red heart (hurt), an arrow pointing up (can level); all dim but the bed, which is lit with a "
         "small \"2\";\n"
         "- at the row's right end, apart, one sort button: a small square button with three stacked bars of falling length and a tiny "
         "anvil beside it (sorted by workplace); closed, no list open;\n"
         "- the cards under it, a grid three across and five rows deep, a slim scrollbar at the right edge. Each card: a square face "
         "portrait filling its top, a small level pill on the face's bottom-left corner with the level number, a slim green health bar, "
         "the first name in bold sans-serif, and one fact line: the small painted icon of the room the unit works in. The cards, left to "
         "right and top to bottom: \"Rusk\" \"8\" an anvil, \"Mira\" \"8\" an anvil, \"Hesk\" \"7\" a cooking pot, \"Nia\" \"9\" an open "
         "book, \"Torv\" \"7\" an open book, \"Sigrid\" \"9\" a bed, \"Ama\" \"8\" a cooking pot, \"Odo\" \"8\" a cooking pot, \"Kell\" "
         "\"6\" a crate, \"Bram\" \"7\" a cracked red heart, \"Tamsin\" \"7\" a quill, \"Garrow\" \"5\" a crate, \"Dagna\" \"4\" a "
         "pickaxe, \"Pell\" \"3\" a sack of grain, \"Vosk\" \"5\" a round straw bale. Dagna, Pell and Vosk are thralls: each wears a plain iron "
         "collar in the portrait and a small iron ring badge on the card's top-right corner. Bram's card is greyed (hurt, in the Infirmary); "
         "Sigrid's and Vosk's cards carry a small grey sleeping-cap badge (idle).\n\n")

MENU = {
  'A': ("The menu links, a row along the top of the fort, centred between the two side panels, from 16% to 79% of the width and 8.5% "
        "to 15% of the height: ten square painted icon buttons side by side on small dark oak tiles, each with its one-word name under it "
        "in small bold sans-serif: a notice pinned with a brass pin \"Quests\" with a small red round badge, a folded newspaper \"Paper\", "
        "a rolled map \"Map\", a market stall awning \"Market\", three heads \"Roster\", a wall calendar \"Plan\", a leather satchel \"Items\" "
        "with a small badge \"3\", an old amphora \"Relics\" , a hooded figure with a question mark \"Unknowns\" with a small badge \"2\", "
        "a scroll \"Report\".\n\n"
        "The fort's own controls, a parchment tab bar along the bottom centre, from 25% to 75% of the width and 91% to 98% of the height: "
        "five layer tabs side by side, each a painted icon and its word: a house \"Rooms\", lit and raised (the layer shown), a work glove \"Jobs\", a lever switch \"Toggles\", a builder's trowel \"Build\", a small trophy \"Decorate\"; then, apart, three "
        "small round icon buttons: an eye (fade the walkways, stairs and rails in front), a name tag (room labels), and a short horizontal "
        "zoom slider with a small magnifying glass; at the bar's right end a brass button with a small stack of bricks and \"New Building\" with a small "
        "badge \"2\".\n\n"),
  'B': ("The menu links, a dock along the bottom centre, from 20% to 80% of the width and 85% to 98.5% of the height: ten round painted "
        "medallion buttons in a row, each larger than a chip, a brass rim, its one-word name under it in small bold sans-serif on a dark "
        "oak plate: a notice pinned with a brass pin \"Quests\" with a small red round badge, a folded newspaper \"Paper\", a rolled map "
        "\"Map\", a market stall awning \"Market\", three heads \"Roster\", a wall calendar \"Plan\", a leather satchel \"Items\" with a small "
        "badge \"3\", an old amphora \"Relics\", a hooded figure with a question mark \"Unknowns\" with a small badge \"2\", a scroll "
        "\"Report\".\n\n"
        "The fort's own controls, a slim column of parchment tabs standing on the fort's left edge, just right of the goods list, from "
        "14.6% to 19% of the width and 20% to 75% of the height: five layer tabs stacked, each a painted icon over its word: a house "
        "\"Rooms\", lit and pulled out (the layer shown), a work glove \"Jobs\", a lever switch \"Toggles\", a builder's trowel "
        "\"Build\", a small trophy \"Decorate\"; under them, apart, three small round icon buttons stacked: an eye (fade the walkways, stairs "
        "and rails in front), a name tag (room labels), a magnifying glass over a short vertical zoom slider. A brass button with a small stack of bricks "
        "\"New Building\" with a small badge \"2\" sits at the top right of the fort, just left of the units list, at 9% of the height.\n\n"),
  'C': ("The menu links, bookmark tabs sticking out from the units list's left edge, from 75% to 81% of the width and 10% to 72% of the "
        "height: ten ribbon tabs stacked, each a painted icon and its one-word name in small bold sans-serif, the ribbons in deep navy with "
        "a brass edge: a notice pinned with a brass pin \"Quests\" with a small red round badge, a folded newspaper \"Paper\", a rolled map "
        "\"Map\", a market stall awning \"Market\", three heads \"Roster\", a wall calendar \"Plan\", a leather satchel \"Items\" with a small "
        "badge \"3\", an old amphora \"Relics\", a hooded figure with a question mark \"Unknowns\" with a small badge \"2\", a scroll "
        "\"Report\".\n\n"
        "The fort's own controls, a floating parchment pill at the top centre of the fort, just under the top bar, from 30% to 70% of the "
        "width and 8.5% to 14% of the height: five layer tabs side by side, each a painted icon and its word: a house \"Rooms\", lit (the "
        "layer shown), a work glove \"Jobs\", a lever switch \"Toggles\", a builder's trowel \"Build\", a small trophy "
        "\"Decorate\"; then, apart, an eye button (fade the front) and a name tag button (room labels). At the bottom centre of the fort a "
        "brass button with a small stack of bricks \"New Building\" with a small badge \"2\", and at the fort's bottom right, just left of the units list's "
        "bookmarks, a short vertical zoom slider with a small magnifying glass.\n\n"),
}

STYLE = ("Every skull is a bare skull with no bones under it.\n\n"
         "Each unit is a different grown adult of a fantasy company: men and women of many races (humans of many skin tones, elves, orcs, "
         "dwarves, wolfkin men with wolf heads, grown catfolk women with mature human faces and cat ears, dragonkin men with dragon heads), in "
         "their twenties to fifties. Rusk is a grey wolfkin hunter, Sigrid a red-haired shieldmaiden.\n\n"
         "The interface style, the same on every panel: a dark fantasy mercenary game drawn like a polished Japanese mobile RPG. Panels "
         "float over the fort, each a clean rounded card of warm cream parchment with a thin dark oak frame and a thin brass trim, a soft "
         "shadow under it. Headings in a bold readable serif, dark brown ink on the parchment; small labels in a plain bold sans-serif. Every "
         "label is horizontal, large enough to read at a glance, and high contrast against what is behind it. Icons are small painted "
         "pictures in the same anime finish, round or square, never flat clip art. Numbers sit in chips: a rounded pill with its icon on the "
         "left and the number on the right; a level chip is its text alone, with no icon. The game's colours: parchment cream, dark oak "
         "brown, brass gold, deep navy for shadows, green for good and red for bad. The panels cover only their own areas: the fort shows "
         "clearly between them.\n\n"
         "Face portraits and icons are in this game's illustration finish: richly detailed Japanese mobile RPG anime art, smooth digital "
         "colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights, expressive anime eyes with adult features. "
         "Highlights are soft round gleams, never pointed sparkles. A face portrait is the head and shoulders of a grown adult, turned "
         "slightly, in a square frame with a thin brass rim and slightly rounded corners.\n\n"
         "Every person shown is a grown adult with an adult face and build. No cross shapes anywhere: no plus signs, no X marks, no close "
         "buttons with an X, no crossed weapons, no swords with crossguards, no crossed window bars; arrows, triangles, stars with five "
         "points, circles and T shapes are fine. Every glow is round and soft-edged. The only words and numbers on the screen are the ones in "
         "quotation marks in this description, each spelled exactly as written; there are no placeholder lines, grey strokes or blurred lines "
         "of fake print anywhere: a place with no quoted words stays empty. The little super-deformed figures are grown adults despite their "
         "small proportions: adult faces, stubble on the men, broad shoulders, adult builds.")

def layout(v):
    return HEAD + "The layout:\n\n" + TOP + GOODS + UNITS + MENU[v] + FORT + STYLE + "\n"

if __name__ == '__main__':
    for v in 'ABC':
        open(os.path.join(here, 'prompts', f'F1{v}.txt'), 'w').write(layout(v))
        print(f'F1{v}', len(layout(v)))
