# E-0624 round 1: the two zero-context readers' fixes, applied to the rendered prompts (make-r1.py writes them first).
import os
here = os.path.dirname(os.path.abspath(__file__))
P = lambda n: open(os.path.join(here, 'prompts', n + '.txt')).read()

def fix(name, s, pairs):
    for a, b in pairs:
        assert s.count(a) == 1, (name, a[:80], s.count(a))
        s = s.replace(a, b)
    return s

COMMON = [
    ("its rooms open to the viewer like a doll's house", "its rooms open to the viewer like a cutaway drawing"),
    ("with its rooms, the little workers in them", "with its rooms, the small-scale adult workers in them"),
    ("every little figure in the fort", "every small figure in the fort"),
    ("Little workers at work in every room", "Small-scale adult workers at work in every room, the Smithy's holding a hammer or tongs, never crossed; windows are plain round-arched openings with no mullions; the Infirmary shows beds and herb jars with no emblem on its blankets"),
    ("Warehouse with crates and sacks", "Warehouse with barrels and sacks"),
    ("and a captive in a linen smock", "and three captives in the cells, a bearded grown man in a torn linen shirt, a grown woman with an adult figure and a broad-shouldered orc man"),
    ("a thin row of twelve tiny pips under it, the fourth lit, and beside it a small red chip with a shield and \"Raid 2w\" (the next threat in two weeks)",
     "a thin row of small round pips under it, one lit, and beside it a small red chip with a plain round shield with no device and \"Raid: 2 weeks\" (the next threat)"),
    ("with a tiny gift box at a mark near its end", "with a tiny round gold medal at a mark near its end"),
    ("- manpower: two small heads \"16 / 18\" and under it in small letters \"12 mercs, 8 thralls\";", "- manpower: two small heads \"16 / 18\";"),
    ("- control: a small iron padlock \"12 / 9\";", "- control: a round iron seal \"12 / 9\";"),
    ("- captives: an iron shackle \"3/4\";", "- captives: an iron shackle \"3 / 4\";"),
    ("the Dormitory a bed \"9/10\"", "the Dormitory a bed \"9 / 10\""),
    ("a small parchment name plate at the room's top centre with the room's painted icon and its name,",
     "a small parchment name plate at the room's top centre with the room's painted icon and its name (the Kitchen a cooking pot, the Smithy an anvil, the Dormitory a bed, the Library an open book, the Mess Hall a bowl, the Infirmary a cracked red heart, the Warehouse a sack, the Prison an iron shackle, the Training Pit a round straw bale),"),
    ("- a sheaf of wheat (Farm), orange band, open:", "- a sheaf of wheat (Farm), orange band, \"102\" up \"4\", open:"),
    ("- a hunting bow (Hunter's Lodge)", "- a hunting bow alone with no arrow (Hunter's Lodge)"),
    ("- a stack of logs (Work Yard)", "- three logs lying parallel (Work Yard)"),
    ("- an anvil (Smithy), orange band, open:", "- an anvil (Smithy), brown band, \"16\" down \"2\", open:"),
    ("- a cooking pot (Kitchen), blue band,", "- a cooking pot (Kitchen), pink band,"),
    ("- a barrel (Brewery), green band,", "- a barrel (Brewery), grey band,"),
    ("then a small arrow at the right end.", "then a small chevron at the right end, pointing right on a closed group and down on an open one."),
    ("all dim but the bed, which is lit with a small \"2\";", "all dim; the bed carries a small \"2\";"),
    ("- the cards under it, a grid three across and five rows deep, a slim scrollbar at the right edge.",
     "- the cards under it, a grid three across and five rows deep, the first fifteen of twenty, a slim scrollbar at the right edge."),
    ("The cards, left to right and top to bottom: \"Rusk\" \"8\" an anvil, \"Mira\" \"8\" an anvil, \"Hesk\" \"7\" a cooking pot, \"Nia\" \"9\" an open book, \"Torv\" \"7\" an open book, \"Sigrid\" \"9\" a bed, \"Ama\" \"8\" a cooking pot, \"Odo\" \"8\" a cooking pot, \"Kell\" \"6\" a crate, \"Bram\" \"7\" a cracked red heart, \"Tamsin\" \"7\" a quill, \"Garrow\" \"5\" a crate, \"Dagna\" \"4\" a pickaxe, \"Pell\" \"3\" a sack of grain, \"Vosk\" \"5\" a round straw bale.",
     "The cards, left to right and top to bottom, grouped by workplace: \"Rusk\" \"8\" an anvil, \"Mira\" \"8\" an anvil, \"Hesk\" \"7\" a cooking pot, \"Ama\" \"8\" a cooking pot, \"Odo\" \"8\" a cooking pot, \"Nia\" \"9\" an open book, \"Torv\" \"7\" an open book, \"Tamsin\" \"7\" a quill, \"Kell\" \"6\" a sack, \"Garrow\" \"5\" a sack, \"Dagna\" \"4\" a pickaxe, \"Pell\" \"3\" a sack of grain, \"Bram\" \"7\" a cracked red heart, \"Sigrid\" \"9\" a bed, \"Vosk\" \"5\" a bed."),
    ("Rusk is a grey wolfkin hunter, Sigrid a red-haired shieldmaiden.",
     "Rusk is a grey wolfkin hunter, Sigrid a red-haired shieldmaiden in her thirties, Mira a woman in her forties with a grey streak, Nia an elf woman with mature features, Ama a dark-skinned woman in her thirties, Tamsin a woman in her late twenties."),
]

BANDS = {
    'A': "The fort's storeys on screen: the roofs from 15% to 24% of the height, the upper storey 24% to 45%, the ground storey 45% to 66%, the basement 66% to 89%. ",
    'B': "The fort's storeys on screen: the roofs from 7% to 20% of the height, the upper storey 20% to 41%, the ground storey 41% to 62%, the basement 62% to 85%. ",
    'C': "The fort's storeys on screen: the roofs from 15% to 24% of the height, the upper storey 24% to 44%, the ground storey 44% to 64%, the basement 64% to 85%. ",
}
EXTRA = {
    'A': [("\"Relics\" , a hooded", "\"Relics\", a hooded"),
          ("a notice pinned with a brass pin \"Quests\" with a small red round badge", "a notice pinned with a brass pin \"Quests\" with a small empty red dot"),
          ("a wall calendar \"Plan\"", "an hourglass \"Plan\""),
          ("a short horizontal zoom slider with a small magnifying glass;", "a short horizontal zoom slider with a round knob and a small magnifying glass;"),
          ("at the bar's right end a brass button with a small stack of bricks and \"New Building\" with a small badge \"2\".",
           "at the bar's right end a brass button with a small stack of bricks and \"New Building\" with a small badge \"2\", no plus sign on it.")],
    'B': [("a notice pinned with a brass pin \"Quests\" with a small red round badge", "a notice pinned with a brass pin \"Quests\" with a small empty red dot"),
          ("a wall calendar \"Plan\"", "an hourglass \"Plan\""),
          ("a dock along the bottom centre, from 20% to 80% of the width and 85% to 98.5% of the height", "a dock along the bottom centre, from 21% to 79% of the width and 87% to 98.5% of the height"),
          ("from 14.6% to 19% of the width and 20% to 75% of the height", "from 14.6% to 20% of the width and 20% to 78% of the height"),
          ("\"Rooms\", lit and pulled out (the layer shown)", "\"Rooms\", lit and sticking further out to the right (the layer shown)"),
          ("a magnifying glass over a short vertical zoom slider.", "a magnifying glass over a short vertical zoom slider with a round knob."),
          ("A brass button with a small stack of bricks \"New Building\" with a small badge \"2\" sits at the top right of the fort, just left of the units list, at 9% of the height.",
           "A brass button with a small stack of bricks \"New Building\" with a small badge \"2\", no plus sign on it, sits at the top right of the fort, from 70% to 80% of the width and 8.5% to 13% of the height.")],
    'C': [("a notice pinned with a brass pin \"Quests\" with a small red round badge", "a notice pinned with a brass pin \"Quests\" with a small empty red dot"),
          ("a wall calendar \"Plan\"", "an hourglass \"Plan\""),
          ("from 75% to 81% of the width and 10% to 72% of the height", "from 76.5% to 81% of the width and 10% to 72% of the height"),
          ("At the bottom centre of the fort a brass button with a small stack of bricks \"New Building\" with a small badge \"2\", and at the fort's bottom right, just left of the units list's bookmarks, a short vertical zoom slider with a small magnifying glass.",
           "At the bottom centre of the fort, from 42% to 58% of the width and 90% to 97% of the height, a brass button with a small stack of bricks \"New Building\" with a small badge \"2\", no plus sign on it; and from 77% to 80% of the width and 76% to 95% of the height, just left of the units list, a short vertical zoom slider with a round knob and a small magnifying glass.")],
}
for v in 'ABC':
    s = fix(v, P(f'F1{v}'), COMMON + EXTRA[v])
    s = fix(v, s, [("The fort, behind everything: ", "The fort, behind everything. " + BANDS[v])])
    open(os.path.join(here, 'prompts', f'F1{v}.txt'), 'w').write(s)
    print(v, len(s))
