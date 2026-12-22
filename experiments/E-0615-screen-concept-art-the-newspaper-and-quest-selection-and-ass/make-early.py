# E-0615 finals, pt 2039: (1) the quest board in the early game, three quests (FQE, from FQB's prompt);
# (2) mods as icons with no words, the name on hover: edits on the board and assignment finals (FQBm, FASm).
import os, re
here = os.path.dirname(os.path.abspath(__file__))
P = lambda n: open(os.path.join(here, 'prompts', n + '.txt')).read().strip()

def fix(name, s, pairs):
    for a, b in pairs:
        assert s.count(a) == 1, (name, a[:70], s.count(a))
        s = s.replace(a, b)
    return s

MODS = ("then its mod icons: each mod is a small round painted icon with no word, the same size as the weak and resist icons beside "
        "it (Thorns a single curved thorny stem on a dark red disc, Regenerating a green leaf on a dark green disc, Elite a plain gold "
        "band crown with round-tipped points on a dark purple disc); hovering one shows its name;")
s = P('FQB')
i, j = s.index("The seven quests and their facts"), s.index("Numbers sit in chips, except")
QUESTS = """The three quests and their facts, each shown on its own poster, in this order:
1. "Robbers' Woods": a green difficulty pill with a single small white skull alone and "Lv 2"; no faction, a small grey chip "Company work"; a sunny forest with bandits holding clubs; weak: a flame icon with a small green triangle pointing up; resists: a wind swirl icon with a small red triangle pointing down; no mods; its route: a bandit's head "92%", a brass key with a gold coin badge "85%", a bandit's head "90%", a small chest; its seal "88%"; a cracked red heart "10%"; its reward: a plain gold coin "40" and a small cloth sack of grain with "10"; two hollow seat circles.
2. "Wolf Den": a blue pill with two small white skulls and "Lv 3"; the Wolfkin Tribes' brown-grey banner with a white bone fang, "Wolfkin Tribes"; a rocky den under pines at dusk, grey wolves; weak: a flame, green triangle; resists: a pale blue hexagon gem with a smooth face and no lines inside, red triangle; no mods; route: a wolf's head, a brown pawprint with a cracked red heart badge, a wolf's head, a larger glowing wolf's head, a chest; seal "71%"; heart "20%"; reward: coin "70" and a bundle of grey furs with "4"; three seat circles.
3. "Old Barrow": an orange pill with three small white skulls and "Lv 4"; no faction, a small grey chip "Company work"; a grassy burial mound at dusk with a plain dark stone doorway with a blank lintel and no symbols, no graves, skeletons with round shields and clubs; weak: a plain round gold sun disc with no rays, green triangle; resists: a pale blue hexagon gem with a smooth face, red triangle; one mod icon, Thorns; route: a skull, an open eye with a green heart badge, a skull, a larger glowing skull, a chest; seal "49%"; heart "35%"; reward: coin "110" and a purple gem with "1"; three seat circles. The pointer, a plain small arrow cursor, rests on its Thorns icon, and a small dark rounded tooltip with a thin brass edge sits just above the icon: "Thorns" in bold and under it "Foes hurt whoever hits them."
"""
s = s[:i] + QUESTS + "\n" + s[j:]
FQE = fix('FQE', s, [
    ("then its mod chips;", MODS),
    ("a brass chip \"Week 14\" at the right", "a brass chip \"Week 2\" at the right"),
    ("This is the weekly quest board: the player picks one quest a week for a squad.",
     "This is the weekly quest board early in the game, when only three quests are on offer: the player picks one quest a week for a squad."),
    ("three posters across, each about 20.5% of the screen's width and 41% of its height, with small gaps; two full rows (quests 1 to 6), "
     "and below them only the top edge of a third row (quest 7, its timer chip and the top of its window showing) cut off at the screen's "
     "bottom, with a slim scrollbar in the gap between the grid and the map: the grid scrolls down for it.",
     "three posters across, each about 20.5% of the screen's width and 41% of its height, with small gaps; this week only one row (quests "
     "1 to 3), from 8% to 49% of the height. Below that row the board stands bare to the screen's bottom: the board's own dark oak planks "
     "running level, a few small old pin holes and paler squares where notices once hung, nothing written; no scrollbar."),
    ("The threat posters (6 and 7) are laid out exactly like every other poster, with their timer chip. Poster 3, Snow Wastes, is the "
     "picked one: it glows warm gold, and a glowing brass button \"Choose Squad\" overlaps its bottom frame and the top edge of the poster below.",
     "Poster 1, Robbers' Woods, is the picked one: it glows warm gold, and a glowing brass button \"Choose Squad\" overlaps its bottom frame."),
    ("(Robbers' Woods green, The Crypt blue, Snow Wastes orange, Sunken Mill orange, Ember Lair purple; the two threats' points and tags red)",
     "(Robbers' Woods green, Wolf Den blue, Old Barrow orange), all three near the fort"),
    ("Snow Wastes' point and tag glow, and a dotted gold route runs to its point from the fort.",
     "Robbers' Woods' point and tag glow, and a dotted gold route runs to its point from the fort."),
    ("Numbers sit in chips, except the win chance on each seal and the odds under the picked quest's route stops. Only the picked quest, Snow Wastes, shows",
     "Numbers sit in chips, except the win chance on each seal and the odds under the picked quest's route stops. Only the picked quest, Robbers' Woods, shows"),
])
# The prompt reader's fixes: only this board's papers and badges; no timer chip; furs tied with one band; soft sunlight.
FQE = fix('FQE', FQE, [
    ("; the Elven Woods' on a sheet of fine pale green vellum with a gilded border of flowing vines and leaves, a single small leaf in "
     "each corner, the vines never crossing, its name in a graceful serif, a white silk ribbon banner with a green leaf and \"Elven Woods\"", ""),
    ("; the Southern Isles' as a crisp harbour bill on saffron paper with a teal wave border, a saffron banner with a round sun disc with "
     "no rays over teal waves and \"Southern Isles\"; Ember Lair, the nightmare quest, on charred dark parchment with glowing ember edges; "
     "the threats on torn dark red warning posters each corner held by one round-headed nail.", "."),
    ("(or the grey \"Company work\" chip, or, for a quest with neither, its timer chip)", "(or the grey \"Company work\" chip)"),
    ("(a skill icon: a brass key, an open eye, a brown pawprint, two hands in a handshake)", "(a skill icon: a brass key, an open eye, a brown pawprint)"),
    (", a closed iron door, one solid flat-topped slab of dark iron with a ring handle, square at the top, never arched or rounded (a fail "
     "ends the quest), a clenched fist with a small green up arrow (a pass makes the next fight easier), a small grown figure with a gold "
     "star (a pass recruits someone).", "; only the badges named on each quest appear."),
    ("a bundle of grey furs with \"4\"", "a bundle of grey furs tied with one band, with \"4\""),
    ("a sunny forest with bandits holding clubs", "a forest in soft sunlight with no light beams, bandits holding clubs"),
])
assert 'Snow Wastes' not in FQE and 'Ember' not in FQE.split('The three quests')[1], 'leftover'

EDIT_TAIL = ("Everything else in the picture stays exactly as it is, pixel for pixel: the names, numbers, stamps, hearts, weak and resist "
             "icons, routes, rewards, text, colours and layout.")
FQBm = ("Edit the attached picture. Change only the word chips in the posters' foes rows. On Snow Wastes (\"Thorns\", \"Regenerating\"), "
        "Sunken Mill (\"Thorns\") and Ember Lair (\"Regenerating\", \"Elite\"), each word chip becomes a small round painted icon with no "
        "word, the same size as the weak and resist icons beside it, in the same place in the row: Thorns a single curved thorny stem on a "
        "dark red disc, Regenerating a green leaf on a dark green disc, Elite a plain gold band crown with round-tipped points on a dark "
        "purple disc. Where a chip was wider than its icon, the poster's own paper shows. " + EDIT_TAIL)
FASm = ("Edit the attached picture. Change only the two word chips \"Thorns\" and \"Regenerating\" in the foes row of the quest card at "
        "the left: each becomes a small round painted icon with no word, the same size as the flame and gem icons beside it, in the same "
        "place: Thorns a single curved thorny stem on a dark red disc, Regenerating a green leaf on a dark green disc. Where a chip was "
        "wider than its icon, the card's own paper shows. " + EDIT_TAIL)
for name, txt in [('FQE', FQE), ('FQBm', FQBm), ('FASm', FASm)]:
    open(os.path.join(here, 'prompts', name + '.txt'), 'w').write(txt + "\n"); print(name, len(txt.split()), 'words')
