# E-0624 unit cards by rarity (pt 2084): the designer: "it should be either color coded or the card changed depending on rarity" (any
# art with squad cards), then, of the HTML mocks: "card borders, but make them look nicer", "The background of their faces should also
# have some tint of their rarity", "the solid color doesnt fit the rest of the game", "shouldnt they be like paper ish instead of glossy
# like metals?", "can you ask codex to try and concept art them instead of drawing manually? because it looks bad the one you have. best
# is M." So the image model paints option M: the card's parchment dyed by rarity, deckled, gilded edges from Legendary.
# CM1 a card sheet (refs: the M mock, the interface finish); CM2 the busy fort with one row of such cards (refs: FFAm, the M mock).
import os
here = os.path.dirname(os.path.abspath(__file__))
RAR = ("the six rarities, each a different dye of the parchment: Common plain undyed natural parchment, cream and pale tan; Uncommon "
       "parchment dyed soft moss green; Rare parchment dyed muted blue like faded indigo; Epic parchment dyed dusky violet; Legendary "
       "parchment dyed warm amber gold, its edges gilded with a thin line of real gold leaf; Mythic parchment dyed deep crimson red, its "
       "edges gilded with gold leaf and a little gold tooling at its corners")
CARD = ("Each card is a small piece of thick handmade parchment, matte, with soft fibres and a faint mottled texture, its edges deckled "
        "and slightly uneven like hand-torn paper, never glossy, never metal, no plastic shine. Its top part is a window holding the "
        "unit's painted head and shoulders on a soft watercolour wash of the card's own dye colour, a little lighter behind the head; "
        "under the window the unit's first name is written in dark brown ink in a small hand-lettered serif straight on the dyed "
        "paper; on the window's bottom-left corner a small parchment tag with the level number in ink; on its bottom-right corner a "
        "plain small painted icon of where the unit works, with no badge behind it. ")
STYLE = ("Painted in this game's illustration finish: richly detailed Japanese mobile RPG anime art, smooth digital colouring, sharp "
         "controlled linework, the parchment textured and lived-in like a medieval quest notice. Every person is a grown adult with an "
         "adult face and build. No cross shapes anywhere: no plus signs, no X marks, no crossed weapons. The only words are the ones in "
         "quotation marks here.")
CM1 = ("A design sheet of unit portrait cards for a medieval fantasy mercenary company management game, on a dark oak table. Two pictures "
       "are attached: the first is a rough mock of this card design (dyed paper cards by rarity) whose idea to follow and whose drawing to "
       "surpass; the second is another screen of this game, for its finish. Six cards stand in a row, large and centred, left to right "
       "from the lowest rarity to the highest, each with its rarity's word lettered small under it on the table: \"Common\", "
       "\"Uncommon\", \"Rare\", \"Epic\", \"Legendary\", \"Mythic\". The cards are " + RAR + ". " + CARD +
       "The six units: \"Rusk\" level \"7\" a grey-bearded northern man in his fifties, an anvil; \"Nia\" level \"8\" an elf woman in "
       "her thirties with mature features, a cooking pot; \"Hesk\" level \"6\" a broad orc man in his thirties, an open book; \"Ama\" "
       "level \"9\" a dark-skinned southern woman in her thirties, a sheaf of wheat; \"Torv\" level \"8\" a grey wolfkin man with a wolf "
       "head, an anvil; \"Garrow\" level \"10\" a red dragonkin man with a dragon head, a plain round shield. The higher the rarity, the "
       "richer the card feels, but every one is paper. " + STYLE + "\n")
CM2 = ("Edit the attached picture, a game screen of a fort with two rows of unit cards along the bottom. Keep the fort, the top bar, the "
       "icon menus at the left, the layer switch and the goods column at the right exactly as they are. Change only the card tray at the "
       "bottom: it becomes ONE row of cards, the tray half as tall, the fort showing down to it, the tray's slim strip of controls at its "
       "left end kept (now its button's chevron points up, to show two rows); the row runs from the strip to the goods column, fifteen "
       "cards side by side, a small arrow at its right end. The cards are restyled after the second attached picture, a rough mock to "
       "follow and surpass: " + CARD + "Their parchment is dyed by each unit's rarity, " + RAR + "; across the row a natural mix, "
       "mostly Common, Uncommon and Rare, a few Epic, two Legendary, one Mythic. Keep the cards' names and levels and the Nature number "
       "under each name, in falling order: \"Rusk\" \"9\", \"Nia\" \"8\", \"Hesk\" \"7\", \"Ama\" \"7\", \"Pell\" \"6\", \"Mira\" \"6\", "
       "\"Odo\" \"5\", \"Torv\" \"5\", \"Dagna\" \"4\", \"Tamsin\" \"4\", \"Kell\" \"3\", \"Garrow\" \"3\", \"Bram\" \"2\", \"Sigrid\" "
       "\"2\", \"Vosk\" \"2\"; thralls' cards (Pell, Dagna, Vosk) with a thin iron ring at a top corner, Bram's card greyed with a tiny "
       "cracked heart, Kell's with a tiny sleeping cap. " + STYLE + "\n")
if __name__ == '__main__':
    for k, s in {'CM1': CM1, 'CM2': CM2}.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))

# The designer on CM1/CM2: "its rpetty bad, doesnt look like parchment of paper, looks like molds". So the paper stays clean and the
# rarity goes into medieval materials laid on it: P1 a painted border band, P2 a cloth banner for the name, P3 leather bookbinding
# corners, P4 an ink wash behind the face with a double ruled line. One sheet each.
PAPER = ("Each card is clean, smooth, even cream parchment, like good new vellum: a light warm colour with only the faintest grain, NO "
         "stains, NO spots, NO blotches, NO mottling, NO dye on the paper itself; straight crisp edges with softly rounded corners. Its top "
         "part is a window holding the unit's painted head and shoulders; under it the unit's first name in dark brown ink in a small "
         "hand-lettered serif; a small level number in ink at the window's bottom-left; a plain small painted icon of where the unit "
         "works at the window's bottom-right. ")
UNITS = ("The six units, left to right: \"Rusk\" level \"7\" a grey-bearded northern man in his fifties, an anvil; \"Nia\" level \"8\" "
         "an elf woman in her thirties with mature features, a cooking pot; \"Hesk\" level \"6\" a broad orc man in his thirties, an open "
         "book; \"Ama\" level \"9\" a dark-skinned southern woman in her thirties, a sheaf of wheat; \"Torv\" level \"8\" a grey wolfkin "
         "man with a wolf head, an anvil; \"Garrow\" level \"10\" a red dragonkin man with a dragon head, a plain round shield. ")
HUES = ("The rarity colours, Common to Mythic: warm grey, moss green, deep blue, violet, amber gold, crimson; ")
SHEET = ("A design sheet of unit portrait cards for a medieval fantasy mercenary company management game, on a dark oak table. One "
         "picture is attached, another screen of this game, for its finish only. Six cards stand in a row, large and centred, left to "
         "right from the lowest rarity to the highest, each with its rarity's word lettered small under it on the table: \"Common\", "
         "\"Uncommon\", \"Rare\", \"Epic\", \"Legendary\", \"Mythic\". " + PAPER)
P = {
 'P1': SHEET + "The rarity: a border band about a tenth of the card's width painted around the card's edge in matte gouache in the "
       "rarity's colour, hand-painted with a fine darker inked line on its inner edge, like the painted frame of an illuminated page; " +
       HUES + "from Legendary up a thin line of gold leaf painted along the band's inner edge. ",
 'P2': SHEET + "The rarity: under the face, a small heraldic cloth banner with swallowtail ends stretched across the card, the name "
       "lettered on it in ink, the banner's woven cloth in the rarity's colour with soft folds; " + HUES + "from Legendary up the banner "
       "has a gold embroidered edge. The card's own edge is a thin brown inked line. ",
 'P3': SHEET + "The rarity: like a small bound book, each card has soft matte leather caps on its four corners and a narrow leather "
       "strip along its left edge, the leather in the rarity's colour, tooled with a simple blind line; " + HUES + "from Legendary up the "
       "leather is tooled with a little gold. ",
 'P4': SHEET + "The rarity: the window behind the face is a soft watercolour wash in the rarity's colour, lighter at its centre, and the "
       "card is framed by a double ruled line drawn in the same coloured ink, a thin outer line and a thicker inner one; " + HUES +
       "from Legendary up small gold-leaf flourishes at the corners. ",
}
for k in P: P[k] += UNITS + "The higher the rarity, the richer the card, but every card is paper, cloth or leather, matte, never glossy, never metal. " + STYLE + "\n"
if __name__ == '__main__':
    for k, s in P.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))

# The designer: "can you combine P1 and P4". P5: P1's painted border band and P4's wash behind the face. Refs: P1, P4, the finish.
P5 = (SHEET.replace("One picture is attached, another screen of this game, for its finish only.",
      "Three pictures are attached: the first two are earlier design sheets of these very cards, to combine: take the painted border "
      "band from the first and the coloured wash behind the face from the second; the third is another screen of this game, for its "
      "finish only.") +
      "The rarity, two things together: a border band about a tenth of the card's width painted around the card's edge in matte gouache "
      "in the rarity's colour, with a fine darker inked line on its inner edge, like the painted frame of an illuminated page; and the "
      "window behind the face a soft watercolour wash in the same colour, lighter at its centre, so the face glows in its rarity; " + HUES +
      "from Legendary up a thin line of gold leaf along the band's inner edge and small gold-leaf flourishes at the corners. The name is "
      "lettered on the clean parchment under the window, with no banner and no rarity word on the card. " + UNITS +
      "The higher the rarity, the richer the card, but every card is paper and paint, matte, never glossy, never metal. " + STYLE + "\n")
if __name__ == '__main__':
    open(os.path.join(here, 'prompts', 'P5.txt'), 'w').write(P5); print('P5', len(P5))

# The designer: P5 is the card ("yup thats good"); then "especially since we have half stars", "pls desig half stars first", "i want to
# see if its better to also use color, or to make them use two colors thats mixed between them". v5 has thirteen tiers (starTier: 1 star
# Common, 1.5 Common+, 2 Uncommon ... 6 Mythic, 6.5 Mythic+, 7 Mythic++). H1 a colour of its own per tier (v5's thirteen, D-0974);
# H2 a "+" tier's band split diagonally between its word's colour and the next; H3 the band blended from one to the next.
TIERS = ["Common", "Common+", "Uncommon", "Uncommon+", "Rare", "Rare+", "Epic", "Epic+", "Legendary", "Legendary+", "Mythic", "Mythic+", "Mythic++"]
NAMES = [("Rusk", "7", "a grey-bearded northern man in his fifties"), ("Nia", "8", "an elf woman in her thirties with mature features"),
         ("Hesk", "6", "a broad orc man in his thirties"), ("Ama", "9", "a dark-skinned southern woman in her thirties"),
         ("Torv", "8", "a grey wolfkin man with a wolf head"), ("Garrow", "10", "a red dragonkin man with a dragon head"),
         ("Mira", "8", "a human woman in her forties with a grey streak"), ("Odo", "7", "a stocky dwarf man with a braided beard"),
         ("Tamsin", "7", "a catfolk woman in her late twenties with a mature face and cat ears"), ("Kell", "6", "a lean human man in his thirties"),
         ("Sigrid", "9", "a red-haired northern woman in her thirties"), ("Brann", "8", "a bald dark-skinned man in his forties"),
         ("Ysolde", "10", "an elf woman with silver hair and mature features")]
HSHEET = ("A design sheet of unit portrait cards for a medieval fantasy mercenary company management game, on a dark oak table. Two "
          "pictures are attached: the first is the accepted design of these cards: keep exactly its card (clean cream parchment, a "
          "painted border band in the rarity colour with a fine inked inner line, a watercolour wash of the same colour behind the face, "
          "the name in ink under the window, the level at the window's bottom-left, the workplace icon at its bottom-right, gold leaf "
          "from Legendary up); the second is another screen of this game, for its finish. Thirteen cards, one per rarity tier from the "
          "lowest to the highest, in two rows: seven in the top row, six in the bottom row, each with its tier's name lettered small "
          "under it on the table: " + ", ".join(f'"{t}"' for t in TIERS) + ". The cards' units, in the same order: " +
          "; ".join(f'"{n}" level "{l}" {d}' for n, l, d in NAMES) + ". ")
H = {
 'H1': HSHEET + ("How the tiers are coloured: every tier has a colour of its own, the band and the wash in it: Common warm grey, Common+ "
       "sage, Uncommon green, Uncommon+ teal, Rare blue, Rare+ indigo, Epic purple, Epic+ orchid pink-violet, Legendary orange gold, "
       "Legendary+ red-orange, Mythic crimson, Mythic+ deep ruby, Mythic++ black ink with its name and lines in pale gold. "),
 'H2': HSHEET + ("How the tiers are coloured: the six whole tiers have one colour each, the band and the wash in it: Common warm grey, "
       "Uncommon green, Rare blue, Epic purple, Legendary amber gold, Mythic crimson. Each \"+\" tier mixes two colours: its band is split "
       "diagonally from the top-left corner to the bottom-right corner, the upper half in its own tier's colour and the lower half in "
       "the next tier's colour (Common+ grey and green, Uncommon+ green and blue, Rare+ blue and purple, Epic+ purple and amber, "
       "Legendary+ amber and crimson, Mythic+ crimson and black ink), and the wash behind its face blends the same two colours; Mythic++ "
       "is black ink with its lines and name in pale gold. "),
 'H3': HSHEET + ("How the tiers are coloured: the six whole tiers have one colour each, the band and the wash in it: Common warm grey, "
       "Uncommon green, Rare blue, Epic purple, Legendary amber gold, Mythic crimson. Each \"+\" tier blends two colours: its band fades "
       "smoothly from its own tier's colour at the top to the next tier's colour at the bottom (Common+ grey into green, Uncommon+ "
       "green into blue, Rare+ blue into purple, Epic+ purple into amber, Legendary+ amber into crimson, Mythic+ crimson into black "
       "ink), and the wash behind its face does the same; Mythic++ is black ink with its lines and name in pale gold. "),
}
for k in H: H[k] += "Every card is paper and paint, matte, never glossy, never metal. " + STYLE + "\n"
if __name__ == '__main__':
    for k, s in H.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))

# The designer on H2: "for the half and half, instead of making them in the middle, make it striped". H4: a "+" tier's band striped.
H['H4'] = H['H2'].replace("its band is split diagonally from the top-left corner to the bottom-right corner, the upper half in its own "
    "tier's colour and the lower half in the next tier's colour",
    "its band is painted in even diagonal stripes, all running the same way at forty-five degrees, about as wide as the band is thick, "
    "alternating its own tier's colour and the next tier's colour all the way round the card, like a heraldic striped border; the "
    "whole tiers' bands stay one plain colour").replace("and the wash behind its face blends the same two colours",
    "and the wash behind its face is a soft blend of the same two colours")
assert H['H4'] != H['H2']
if __name__ == '__main__':
    open(os.path.join(here, 'prompts', 'H4.txt'), 'w').write(H['H4']); print('H4', len(H['H4']))

# The designer: "yes go and redo the quest squad seleciton" (with the rarity look, pt 2099; units up to Legendary). QS1: an edit of the
# accepted assignment final (screens/quest-2-assignment.jpg): its unit selector's twelve cards and the two seated units' portraits
# restyled; merged back in those areas only. Refs: the screen, H4 (the card and its tiers).
TIER = {"Rusk": "Rare+", "Mira": "Uncommon", "Hesk": "Common+", "Nia": "Epic", "Torv": "Uncommon+", "Sigrid": "Legendary",
        "Ama": "Rare", "Odo": "Common", "Kell": "Common", "Bram": "Uncommon", "Tamsin": "Rare", "Garrow": "Common+"}
LOOK = {"Common": "a plain warm grey band", "Common+": "a band striped in warm grey and green", "Uncommon": "a plain green band",
        "Uncommon+": "a band striped in green and blue", "Rare": "a plain blue band", "Rare+": "a band striped in blue and purple",
        "Epic": "a plain purple band", "Legendary": "a plain amber gold band with gold leaf"}
QS1 = ("Edit the first attached picture, a game screen where the player picks a squad of three from the company's units. Keep the whole "
       "picture exactly as it is, every pixel outside the changes below unchanged: the quest tabs, the quest card, the stage with its "
       "figures, the summary, the filter row and the sort button, and every card's place, size, face, name, level number, health bar and "
       "fact line. Change only how the unit cards look, after the second attached picture, the accepted card design: each of the twelve "
       "cards in the unit selector at the right becomes a card of clean, even cream parchment with a matte painted border band in its "
       "rarity colour (a fine inked line on its inner edge) and a soft watercolour wash of the same colour behind the face; a \"+\" tier's "
       "band is painted in even diagonal stripes, all running one way, of its two colours, and its wash a soft blend of them. The twelve "
       "cards' rarities: " + "; ".join(f"{n} {LOOK[t]}" for n, t in TIER.items()) + ". The same look on the two square face portraits of "
       "the seated units in the columns under the stage: Rusk's (" + LOOK[TIER['Rusk']] + ") and Sigrid's (" + LOOK[TIER['Sigrid']] + "). "
       "The cards keep their state marks: Rusk's and Sigrid's dimmed with their brass \"2\" and \"1\" badges, Torv's lit gold under the "
       "pointer, Bram's greyed with a cracked red heart. Paper and paint, matte, never glossy, never metal. No words are printed on a card "
       "but its name and numbers. " + STYLE.replace("The only words are the ones in quotation marks here.", "Every word and number already on the screen stays exactly as it is.") + "\n")
if __name__ == '__main__':
    open(os.path.join(here, 'prompts', 'QS1.txt'), 'w').write(QS1); print('QS1', len(QS1))

# The designer: "next: fix the quest concept arts" (pt 2102). The quest screens carry small unit faces (Haiku scan): merc faces on the
# route rows (who takes each check), a captive's face with stars in a reward, an elf face slot in a tooltip. QF1, QF3, QF4: one edit each
# of screens/quest-1-selection, quest-3-early-board, quest-4-complications, every unit face in the rarity look (pt 2099), up to Legendary.
QF = ("Edit the attached picture, a game screen of a quest board. Keep the whole picture exactly as it is, every pixel outside the "
      "changes below unchanged: every notice, its paper, its picture, every word, number, icon, stamp and pin, the map. Change only the "
      "small square face portraits of people (the mercs' faces on the notices' route rows, a captive's face among the rewards, any face "
      "in a tooltip): each keeps its face, size and place and is restyled after the second attached picture, the accepted card look: a "
      "thin matte painted border band around the face in its rarity colour with a fine inked inner line, and a soft watercolour wash of "
      "the same colour behind the face. Give the faces a natural mix of rarities, all at or below Legendary: mostly plain warm grey "
      "(Common), green (Uncommon) and blue (Rare) bands, one purple (Epic), and a \"+\" rarity shown as a band in even diagonal stripes of "
      "its two colours on one or two of them; a captive's face that has stars gets the rarity of its stars (one star warm grey, two green, "
      "three blue, four purple, five amber gold with gold leaf) and keeps its stars. Faces of beasts and monsters on the route rows stay "
      "as they are. Paper and paint, matte, never glossy, never metal. " + STYLE.replace("The only words are the ones in quotation marks "
      "here.", "Every word and number already on the screen stays exactly as it is.") + "\n")
if __name__ == '__main__':
    for k in ('QF1', 'QF3', 'QF4'):
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(QF); print(k, len(QF))

# The designer: "ok do the fort one next" (the mid-quest pictures have no interface yet). FR1: the busy fort's two rows of cards in the
# rarity look (an edit of FFAm, merged on the card band); FR2: one row (an edit of FR1m below the fort); FRS: the starter's four cards.
CARDLOOK = ("each card becomes a card of clean, even cream parchment with a matte painted border band in its rarity colour (a fine inked "
            "line on its inner edge) and a soft watercolour wash of the same colour behind the face; a \"+\" rarity's band is painted in "
            "even diagonal stripes, all running one way, of its two colours, its wash a soft blend of them; gold leaf on Legendary only. "
            "Rarities never go above Legendary. ")
KEEP = ("Each card keeps its face, name, level badge, workplace icon, Nature number and state marks (the thralls' iron rings, the hurt "
        "card greyed with its cracked heart, the idle sleeping caps) exactly. Paper and paint, matte, never glossy, never metal. ")
EDIT_TAIL = STYLE.replace("The only words are the ones in quotation marks here.", "Every word and number already on the screen stays exactly as it is.")
FORT_TIER = dict(TIER, Pell="Common+", Dagna="Common", Vosk="Common", Lene="Uncommon", Brann="Rare", Ysolde="Common+", Corr="Common",
                 Halla="Uncommon", Fenn="Common", Iska="Uncommon+", Marro="Common", Tova="Common+", Wenna="Uncommon", Ost="Common", Rhea="Common")
for k in ('Kell', 'Odo'): FORT_TIER[k] = TIER[k]
FR1 = ("Edit the first attached picture, a game screen of a fort with two rows of unit cards along the bottom. Keep the whole picture "
       "exactly as it is, every pixel outside the cards unchanged: the fort, the top bar, the menus, the layer switch, the goods column, "
       "the tray's strip of controls. Restyle only the unit cards, after the second attached picture, the accepted card look: " + CARDLOOK +
       "The cards' rarities, by name (the same units keep the same rarity on every screen): " + "; ".join(f"{n} {LOOK[t]}" for n, t in FORT_TIER.items()) + ". " + KEEP + EDIT_TAIL + "\n")
FR2 = CM2.replace("Edit the attached picture, a game screen of a fort with two rows of unit cards along the bottom.",
                  "Edit the first attached picture, a game screen of a fort with two rows of unit cards along the bottom.")
FR2 = FR2.split("The cards are restyled after the second attached picture")[0] + (
      "The cards keep their look from the first picture, the accepted rarity look: " + CARDLOOK + "Keep each card's rarity as it is in "
      "the first picture. Keep the cards' names and levels and the Nature number under each name, in falling order: \"Rusk\" \"9\", "
      "\"Nia\" \"8\", \"Hesk\" \"7\", \"Ama\" \"7\", \"Pell\" \"6\", \"Mira\" \"6\", \"Odo\" \"5\", \"Torv\" \"5\", \"Dagna\" \"4\", "
      "\"Tamsin\" \"4\", \"Kell\" \"3\", \"Garrow\" \"3\", \"Bram\" \"2\", \"Sigrid\" \"2\", \"Vosk\" \"2\"; thralls' cards (Pell, Dagna, "
      "Vosk) with a thin iron ring at a top corner, Bram's card greyed with a tiny cracked heart, Kell's with a tiny sleeping cap. " +
      EDIT_TAIL + "\n")
FRS = ("Edit the first attached picture, an early-game screen of a small timber fort with four unit cards along the bottom. Keep the whole "
       "picture exactly as it is, every pixel outside the four cards unchanged. Restyle only the four unit cards, after the second "
       "attached picture, the accepted card look: " + CARDLOOK + "Their rarities: Garlak plain green (Uncommon), Tibbi plain warm grey "
       "(Common), Velir warm grey and green striped (Common+), Bren plain warm grey (Common). " + KEEP + EDIT_TAIL + "\n")
if __name__ == '__main__':
    for k, s in {'FR1': FR1, 'FR2': FR2, 'FRS': FRS}.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))
