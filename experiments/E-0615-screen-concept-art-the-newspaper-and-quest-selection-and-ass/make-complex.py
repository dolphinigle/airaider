# E-0615 finals, pt 2049: a quest board of complications (FQC, from FQB's prompt): weird mods, ongoing conditions, favour gained and
# lost, a conflict quest. v5 facts: factions/deals.ts (weird mods, weirdText), events/read.ts questStamp (conditions), board.ts
# conflictFoe (D-1219), params factionDeals (weirdPay 1.2, weirdSquad 0.6, weirdAnswer 4).
import os
here = os.path.dirname(os.path.abspath(__file__))
P = lambda n: open(os.path.join(here, 'prompts', n + '.txt')).read().strip()

def fix(name, s, pairs):
    for a, b in pairs:
        assert s.count(a) == 1, (name, a[:70], s.count(a))
        s = s.replace(a, b)
    return s

MODS = ("then its mod icons: each mod is a small round painted icon with no word, the same size as the weak and resist icons beside "
        "it (Thorns a single curved thorny stem on a dark red disc, Regenerating a green leaf on a dark green disc, Elite a plain gold "
        "band crown with round-tipped points on a dark purple disc); a faction's request, when it has one, comes last in the row: a "
        "round icon in a thick gold ring showing what it needs (a race's small face in profile, or a skill's icon), with a tiny gold "
        "up arrow at its corner; hovering any icon shows its name;")
COND = ("An ongoing condition on a quest is a small round dark badge on its window's bottom-left corner with the condition's own icon, "
        "and beside it, on a small dark pill, the icons of what it changes with a small triangle each, green for the player's good and "
        "red for bad. Favour is a reward like any other: the faction's own emblem on a small round disc with its count, \"+12\" in green "
        "for favour gained, \"−15\" in red for favour lost. A conflict quest, fought against another faction's forces, carries under its "
        "banner a thin dark red ribbon holding the other faction's emblem in a red ring.")
s = P('FQB')
i, j = s.index("The seven quests and their facts"), s.index("Numbers sit in chips, except")
QUESTS = """The six quests and their facts, each shown on its own poster, in this order:
1. "Frostfang Pass": an orange difficulty pill with three small white skulls and "Lv 9"; the Wolfkin Tribes' brown-grey banner with a white bone fang, "Wolfkin Tribes"; a high snowy pass in a howling blizzard, snow as soft round dots streaming sideways, a frost troll with a stone club; the condition Blizzard: its badge a grey storm cloud with snow dots streaming from it, its pill a bare skull with a small red triangle pointing up (the foes are stronger); weak: a flame, green triangle; resists: a pale blue hexagon gem with a smooth face, red triangle; one mod icon, Regenerating; route: a troll's head, a brown pawprint with a cracked red heart badge, a troll's head, a larger glowing troll's head, a chest; seal "52%"; heart "40%"; reward: coin "380", a bundle of grey furs tied with one band "14", and the Wolfkin Tribes' bone fang emblem "+12"; three seat circles.
2. "Moonwell Grove": a blue pill with two small white skulls and "Lv 8"; the Elven Woods' white banner with a green leaf, "Elven Woods"; a silver-lit forest pool ringed by pale birches at night, will-o'-wisp spirits as soft round glows; weak: a plain round gold sun disc with no rays, green triangle; resists: a purple swirl, red triangle; no mods, and last in the row the Elven Woods' request: in its thick gold ring, the small face in profile of a grown elf man with a pointed ear; route: a wisp's head, an open eye with a green heart badge, a wisp's head, a larger glowing wisp's head, a chest; seal "63%"; heart "25%"; reward: coin "300", a purple gem "1", and the Elven Woods' green leaf emblem "+12"; three seat circles. The pointer, a plain small arrow cursor, rests on its request icon, and a small dark rounded tooltip with a thin brass edge sits just beside it: "Needs an elf" in bold, and under it "The squad deals 40% less damage. Elves hit x4. Pays 20% more."
3. "Border Skirmish": an orange pill with three small white skulls and "Lv 9"; the Wolfkin Tribes' brown-grey banner with a white bone fang, "Wolfkin Tribes", and under it the conflict ribbon holding the Elven Woods' green leaf emblem in a red ring; a misty forest edge where a wooden palisade of upright logs meets a stream, grown elf wardens in green cloaks with longbows held low, standing apart from each other; weak: a flame, green triangle; resists: a wind swirl, red triangle; no mods; route: an elf warden's head "84%", a brown pawprint with a closed iron door badge, one solid flat-topped slab of dark iron with a ring handle "77%", an elf warden's head "81%", a larger glowing elf captain's head "66%", a chest; seal "61%"; heart "30%"; reward: coin "360", the Wolfkin Tribes' bone fang emblem "+20" in green, and the Elven Woods' green leaf emblem "−15" in red; three seat circles.
4. "Ash Hollow": a blue pill with two small white skulls and "Lv 8"; no faction, a small grey chip "Company work"; a burnt-out village hollow drowned in thick grey fog, dim shapes of ghouls; the condition Dread Fog: its badge a pale grey fog bank, its pill a red heart with a small red triangle pointing down (the squad starts hurt); weak: a plain round gold sun disc with no rays, green triangle; resists: a dark purple swirl, red triangle; no mods; route: a ghoul's head, a ghoul's head, a brown pawprint with a coin badge, a larger glowing ghoul's head, a chest; seal "69%"; heart "35%"; reward: coin "220" and a small heap of grey iron ore "6"; two seat circles.
5. "Pearl Reef": an orange pill with three small white skulls and "Lv 9"; the Southern Isles' saffron banner with a round sun disc with no rays over teal waves, "Southern Isles"; a turquoise reef at low tide, giant crabs with heavy claws; the condition Favourable Omens: its badge a white dove in flight on a gold disc, its pill a gold coin with a small green triangle pointing up (more gold); weak: a yellow lightning bolt, green triangle; resists: a blue water drop, red triangle; one mod icon, Thorns; route: a crab's head, a crab's head, an open eye with a coin badge, a larger glowing crab's head, a chest; seal "55%"; heart "35%"; reward: coin "450" glowing warmly, a small white pearl "3", and the Southern Isles' sun-over-waves emblem "+12"; three seat circles.
6. "Ember Lair": a purple pill with four small white skulls and "Lv 11"; no faction, a small grey chip "Company work"; a red volcanic cave mouth under a huge blood-red full moon in a night sky, horned lava imps with craggy adult faces; the condition Blood Moon: its badge a blood-red full moon, its pill a bare skull with a small red triangle pointing up and a small open chest with a small green triangle pointing up (stronger foes, richer rewards); weak: a blue water drop, green triangle; resists: a flame, red triangle; two mod icons, Regenerating and Elite; route: an imp's head, an imp's head, a larger glowing black drake's head, a chest; seal "21%"; heart "70%"; reward: coin "900" and a plain gold band crown with round gems and no cross or orb on top; three seat circles.
"""
s = s[:i] + QUESTS + "\n" + COND + "\n" + s[j:]
FQC = fix('FQC', s, [
    ("then its mod chips;", MODS),
    ("a brass chip \"Week 14\" at the right", "a brass chip \"Week 18\" at the right"),
    ("two full rows (quests 1 to 6), and below them only the top edge of a third row (quest 7, its timer chip and the top of its window "
     "showing) cut off at the screen's bottom, with a slim scrollbar in the gap between the grid and the map: the grid scrolls down for it.",
     "two full rows (quests 1 to 6), filling the grid; no scrollbar."),
    ("; the threats on torn dark red warning posters each corner held by one round-headed nail.", "."),
    ("(or the grey \"Company work\" chip, or, for a quest with neither, its timer chip)", "(or the grey \"Company work\" chip)"),
    ("The threat posters (6 and 7) are laid out exactly like every other poster, with their timer chip. Poster 3, Snow Wastes, is the "
     "picked one: it glows warm gold, and a glowing brass button \"Choose Squad\" overlaps its bottom frame and the top edge of the poster below.",
     "Poster 3, Border Skirmish, is the picked one: it glows warm gold, and a glowing brass button \"Choose Squad\" overlaps its bottom "
     "frame and the top edge of the poster below."),
    ("(Robbers' Woods green, The Crypt blue, Snow Wastes orange, Sunken Mill orange, Ember Lair purple; the two threats' points and tags red)",
     "(Frostfang Pass orange, Moonwell Grove blue, Border Skirmish orange, Ash Hollow blue, Pearl Reef orange, Ember Lair purple); the "
     "north of the map under a pale grey haze of blowing snow, Ash Hollow's spot in a grey fog patch"),
    ("Snow Wastes' point and tag glow, and a dotted gold route runs to its point from the fort.",
     "Border Skirmish's point and tag glow, and a dotted gold route runs to its point from the fort."),
    ("Only the picked quest, Snow Wastes, shows", "Only the picked quest, Border Skirmish, shows"),
    (", two hands in a handshake)", ")"),
    (", a clenched fist with a small green up arrow (a pass makes the next fight easier), a small grown figure with a gold star (a pass recruits someone).",
     "; only the badges named on each quest appear."),
])
# The prompt reader's fixes.
FQC = fix('FQC', FQC, [
    ("Elves hit x4. Pays 20% more.", "Elves hit four times as hard. Pays 20% more."),
    ("a wooden palisade of upright logs meets a stream", "a wooden palisade of upright logs lashed side by side with no crossbeams meets a stream"),
    ("ringed by pale birches at night", "ringed by pale birches with straight bare trunks at night"),
    ("giant crabs with heavy claws", "giant crabs with heavy claws raised apart"),
    ("a purple gem \"1\"", "a smooth round purple gem \"1\""),
    ("hovering any icon shows its name;", "hovering an icon names it in a tooltip, and no icon carries a printed word;"),
    ("a brown pawprint with a closed iron door badge, one solid flat-topped slab of dark iron with a ring handle \"77%\"",
     "a brown pawprint with a closed iron door badge (one solid flat-topped slab of dark iron with a ring handle) \"77%\""),
    ("route: a wisp's head, an open eye with a green heart badge, a wisp's head, a larger glowing wisp's head, a chest",
     "route: a wisp's glowing round face, an open eye with a green heart badge, a wisp's glowing round face, a larger glowing wisp's face, a chest"),
    ("\"+12\" in green for favour gained", "\"+12\" in green for favour gained (the plus in a favour count is the one plus sign allowed)"),
    ("and beside it, on a small dark pill, the icons", "and beside it, on a small dark pill no wider than a third of the window, the icons"),
    ("\"Choose Squad\" overlaps its bottom frame and the top edge of the poster below.", "\"Choose Squad\" overlaps its bottom frame only, at its bottom centre."),
])
for bad in ['Snow Wastes', 'Robbers', 'Sunken', 'threat', 'timer']:
    assert bad not in FQC, bad
open(os.path.join(here, 'prompts', 'FQC.txt'), 'w').write(FQC + "\n"); print('FQC', len(FQC.split()), 'words')
