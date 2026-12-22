# E-0615 round 4: the two zero-context readers' fixes, applied to the rendered prompts (make-r4.py runs this before writing).
def fix(name, s, pairs):
    for a, b in pairs:
        if a not in s: raise SystemExit(f'{name}: missing {a[:70]!r}')
        s = s.replace(a, b)
    return s
SKFIX = [("one small white skull icon with no bones under them", "a single small white skull alone"),
         ("small white skull icons with no bones under them", "small white skulls alone")]
def common(s):
    for a, b in SKFIX: s = s.replace(a, b)
    return s

PD = fix('PD', PD, [
    ("on a story picture or a stage", "on a story picture"),
    ("A story that is not about the company's mercs or thralls has no cast.", "A story that is not about the company's own people has no cast."),
    ("This story is not about the company's mercs or thralls, so its picture has no cast", "This story is not about the company's own people, so its picture has no cast"),
    ("{PLAQUE} at the right end of the rule".replace('{PLAQUE}', PLAQUE), PLAQUE + " at the right end of the lower rule"),
    ("the coming twelve weeks, grouped by season", "this week and the eleven after it, grouped by season"),
    ("covered in smooth white snow drifts, the next four spring", "covered in smooth white snow drifts with no falling flakes, the next four spring"),
    ("Under the headline, the event's picture across the column's whole width, in its full 3:2 shape.", "Under the headline, the event's picture, about 85% of the column's width and centred, in its full 3:2 shape."),
    ("two laden camels with striped saddle blankets", "two laden camels with soft saddle pads and striped blankets"),
    ("golden low sun, long shadows", "golden low light, no sun rays, long shadows"),
    ("a lean grown elf woman in her thirties standing with one arm in a white sling", "a tall lean grown elf woman in her thirties standing with one arm in a plain white sling with no markings"),
    ("two adult sprites sitting side by side at leisure (a dark-haired human man and an auburn-haired human woman)", "two adult sprites in their thirties sitting side by side at leisure (a dark-haired human man and an auburn-haired human woman)"),
    ("a stone smithy with a big new forge glowing,", "a stone smithy with plain walls and no windows, a big new forge glowing with round embers,"),
    ("a fort gate with a torn bandit hood lying in the mud", "a fort gate of plain upright planks with no braces, a torn bandit hood lying in the mud"),
    ("The column ends in a soft fade at the bottom, with a slim scrollbar along its right edge: more news below.", "The column ends in a soft fade over empty paper at the bottom, with a slim scrollbar along its right edge: more news below."),
    ("a white speech bubble with a small square face of Hedda:", "the small square face portrait of a merc, a grey-haired human quartermaster woman in her fifties with a lined, shrewd face, with a white speech bubble beside it:"),
    ("then two small boxed advertisements with thin ink borders, each a tiny engraving-style picture and a short line in an old poster typeface: a round wooden bathtub with steam curling up, \"Hot Baths at the Gilded Goose\"; a goat's head, \"Lost: one goat. Answers to Bertha.\" ",
     "then one small boxed advertisement with a thin ink border, a tiny engraving-style picture of a round wooden bathtub with steam curling up and a short line in bold sans-serif: \"Hot Baths at the Goose\". "),
])
SPR = SPR.replace(" or a stage", "")
POPBG2 = ("The week's paper fills the screen behind, dimmed under a dark veil: only its pictures, its season tiles and its ink rules show, as "
          "soft shapes, with no print.")
PP1 = fix('PP1', PP1, [
    (POPBG, POPBG2), ("on a story picture or a stage", "on a story picture"),
    ("The story's picture across the panel's width in its full 3:2 shape, in the illustration finish:", "The story's picture, about 70% of the panel's width and centred, in its full 3:2 shape, in the illustration finish:"),
    ("two lanterns glowing warm on posts, the dark hills and stars beyond", "two plain glass lanterns glowing warm on posts, the dark hills and tiny round dots of starlight beyond"),
    ("4. A row with the two mercs: for each, a square face portrait with its first name under it, \"Odo\" and \"Tamsin\", and beside each a small green chip with a smiling face and \"Mood ▲\"; between the two faces a pink chip with a heart and \"Lovers\".",
     "4. A row with the two mercs, left to right: Odo's square face portrait (the dark-haired man) with \"Odo\" under it; his small green chip with a smiling face and \"Mood ▲\"; a pink chip with a heart and \"Lovers\"; Tamsin's small green chip with a smiling face and \"Mood ▲\"; Tamsin's square face portrait (the auburn-haired woman) with \"Tamsin\" under it."),
])
PP2 = fix('PP2', PP2, [
    (POPBG, POPBG2),
    ("in the week's paper (its row in Coming Up), and it opens", "in the week's paper, and it opens"),
    ("a parchment card with a dark red frame and brass trim", "a parchment card whose frame is dark red instead of oak, with brass trim"),
    ("Its picture across the panel's width in its full 3:2 shape, in the illustration finish:", "Its picture, about 60% of the panel's width and centred, in its full 3:2 shape, in the illustration finish:"),
    ("a stone fort's wall at night seen from outside", "a stone fort's wall at night seen from outside, with narrow straight slit windows"),
    ("a few rough grown men in hoods with clubs and round shields", "a few rough grown men in ragged cloaks, bare-headed or in fur caps, with clubs and plain round shields with a central boss"),
    ("a small poster-like chip of the raid's quest with three small white skull icons with no bones under them, \"Lv 8\" and a red wax seal \"81%\".",
     "a small parchment card like a wanted poster showing three small white skulls alone; beside it \"Lv 8\" and a plain red wax seal \"81%\"."),
])
PP2 = PP2.replace(RULES, RULES_P)

ODDS_NOTE = ("Numbers sit in chips, except the win chance on each seal and the odds under the picked quest's route stops. Only the picked "
             "quest, Snow Wastes, shows odds under its route stops; every other quest shows its route as icons only.")
QFIX = [
    ("a fight icon (a bandit's head) \"95%\", a check icon (a brass key) \"90%\", a bandit's head \"93%\", a small chest", "a bandit's head, a brass key, a bandit's head, a small chest"),
    ("route: a skull's head \"85%\", an open eye \"80%\", a skull's head \"82%\", a larger glowing skull's head (the boss) \"74%\", a chest", "route: a skull, an open eye, a skull, a larger glowing skull (the boss), a chest"),
    ("skeletons with round shields;", "skeletons with round shields and clubs;"),
    ("snowy slopes, a dire wolf, a lynx, a big cave bear;", "snowy slopes with snow as soft round dots, a dire wolf, a lynx, a big cave bear;"),
    ("\"Thorns\" with a short thorny twig", "\"Thorns\" with a single curved thorny stem"),
    ("one mod chip \"Thorns\";", "one mod chip \"Thorns\" with a single curved thorny stem;"),
    ("a half-sunk mill house in a misty marsh with no wheel", "a half-sunk wooden house with plain plank walls and solid shutters in a misty marsh, no wheel, no sails"),
    ("route: a frog's head \"84%\", a frog's head \"80%\", a brown pawprint \"72%\", a larger glowing frog's head \"55%\", a chest", "route: a frog's head, a frog's head, a brown pawprint, a larger glowing frog's head, a chest"),
    ("reward: coin \"320\" and a stack of logs", "reward: coin \"320\" and a pile of logs all lying the same way"),
    ("\"Elite\" with a small gold crown", "\"Elite\" with a plain gold band crown with round-tipped points"),
    ("route: an imp's head \"60%\", an imp's head \"55%\", a larger glowing black drake's head \"28%\", a chest", "route: an imp's head, an imp's head, a larger glowing black drake's head, a chest"),
    ("reward: coin \"800\" and a jewelled gold crown", "reward: coin \"800\" and a plain gold band crown with round gems"),
    ("the company's stone fort at night with bandit torches at its walls", "the company's stone fort at night, narrow straight slit windows, bandit torches at its walls"),
]
QA4 = fix('QA4', common(QA4), QFIX + [
    ("Row 3, Snow Wastes, is the picked one: it glows warm gold and a glowing brass button \"Choose Squad\" sits at its right end.", "Row 3, Snow Wastes, is the picked one: it glows warm gold, and a glowing brass button \"Choose Squad\" takes the place of its seat circles."),
    ("a column of rich quest rows, each about 17% of the screen's height, five fitting, a slim scrollbar on the right edge and the top edge of a sixth row cut off at the bottom: the list scrolls for the rest.",
     "a column of rich quest rows, each about 17% of the screen's height: rows 1 to 5 in full, then only the top edge of row 6 with its name \"Raid on the Hold\" showing, cut off at the bottom, and a slim scrollbar on the list's right edge: the list scrolls for the rest. Quests 6 and 7 below are listed for that cut-off row and what lies beyond it."),
])
QA4 = QA4.replace("Each seal is a round red wax seal with the win chance in it;", ODDS_NOTE + " Each seal is a round red wax seal with the win chance in it;")
QB4 = fix('QB4', common(QB4), QFIX + [
    ("its faction banner across its top (or the grey \"Company work\" chip);", "its faction banner across its top (or the grey \"Company work\" chip, or, for a quest with neither, its timer chip);"),
    ("a row with its seal and heart at the left and its reward and seats at the right.", "a row with its seal and heart; then a row with its reward and its seats. Poster 7's lower rows stay empty."),
    ("a painted 3:2 window of its place", "a painted 2:1 window of its place"),
    ("seven round brass pins carrying \"1\", \"2\", \"3\", \"4\", \"5\", \"6\" and \"7\"; pin 3 glows", "seven round brass pins carrying \"1\", \"2\", \"3\", \"4\", \"5\", \"6\" and \"7\", pins 6 and 7 red and close to the fort; pin 3 glows"),
])
QB4 = QB4.replace("Each seal is a round red wax seal with the win chance in it;", ODDS_NOTE + " Each seal is a round red wax seal with the win chance in it;")
SORTFIX = ("and sort chips \"Place\", \"Power\", \"Level\", \"Power\" lit", "and sort chips \"Place\", \"Power\" and \"Level\", with \"Power\" lit")
SA = fix('SA', common(SA), [
    SORTFIX,
    ("Under it a grid of unit cards, three across and four rows deep, twelve cards,", "Under it a grid of unit cards, four across and three rows deep, twelve cards,"),
    ("a brown pawprint \"82%\" with a tiny face of the wolfkin under it", "a brown pawprint \"82%\" with a tiny square face of the wolfkin beside it"),
    ("a chip of what the company's work at home loses while they are away:", "a chip for the work at home lost while they are away:"),
    ("a large glowing brass \"Send\", with", "a large glowing brass \"Send\" button, with"),
    ("with a bow and no arrow nocked", "with a bow and no arrow nocked, his arrows hidden in a closed quiver"),
    ("Sigrid's and Rusk's cards are dimmed", "Sigrid is the red-haired shieldmaiden and Rusk the grey wolfkin on the stage; their cards are dimmed"),
])
SB = fix('SB', common(SB), [
    SORTFIX,
    ("Under it one row of fourteen unit cards side by side, a small \"◀ 4\" at the left end and \"22 ▶\" at the right end (cards off each side).", "Under it one row of twelve unit cards side by side, a small \"◀ 4\" at the left end and \"24 ▶\" at the right end (cards off each side)."),
    ("a brown pawprint \"82%\" with a tiny square face of the wolfkin under it", "a brown pawprint \"82%\" with a tiny square face of the wolfkin beside it"),
    ("then a large glowing brass \"Send\" button and, above it, two dark oak text buttons \"Clear\" and \"Auto-Pick\".", "then two dark oak text buttons \"Clear\" and \"Auto-Pick\" side by side, and under them a large glowing brass \"Send\" button."),
    ("with a bow and no arrow nocked", "with a bow and no arrow nocked, his arrows hidden in a closed quiver"),
    ("Sigrid's and Rusk's cards are dimmed", "Sigrid is the red-haired shieldmaiden and Rusk the grey wolfkin on the stage; their cards are dimmed"),
])
SB = SB.replace(cards(14), cards(12))
