# E-0615 round 5b (D-1103 pt 2011): every quest card styled as a quest notice, each faction's paper its own (v5's factionPaper and
# FactionRibbon, point 1245): the banner with the faction's mark and name, the paper and frame in its colours, its own ornament.
PAPERS = ("Every poster is a quest notice: a sheet of paper pinned up like a posted contract, its facts printed on it, and each faction "
          "sends its notices on its own paper, so a glance tells who asked: the company's own work (no faction) on plain cream notice paper "
          "with a simple ink border and a brass tack at its top; the Elven Woods on smooth pale green paper, neat and clean-cut, a fine border "
          "of flowing vines and leaves, small elegant leaf and thin crescent-moon symbols in its corners, a white banner with a green leaf and "
          "\"Elven Woods\" in a graceful serif, its frame deep green; the Wolfkin Tribes on rough light brown-grey paper like scraped hide, "
          "its edges ragged, three claw scratches along its border, tied at the top with a cord to a bone fang, a brown-grey banner with a "
          "white bone fang and \"Wolfkin Tribes\", its frame brown-grey; the Southern Isles on light saffron paper with a teal wave border, a "
          "saffron banner with a round sun disc with no rays over teal waves and \"Southern Isles\", its frame saffron; the nightmare on "
          "dark cream paper with scorched edges; the threats on dark red paper with flame-edged frames.")
def restyle(s, name):
    s = fix(name, s, [
        ("a grey chip \"Company work\"; a squat stone vault", "the Elven Woods' white banner with a green leaf, \"Elven Woods\"; a squat stone vault"),
        ("a brown-grey faction banner with a white fang, \"Wolfkin Tribes\";", "the Wolfkin Tribes' brown-grey banner with a white bone fang, \"Wolfkin Tribes\";"),
        ("a sea-blue faction banner with a white wave, \"Southern Isles\";", "the Southern Isles' saffron banner with a round sun disc with no rays over teal waves, \"Southern Isles\";"),
    ])
    return s
QC5 = restyle(QC5, 'QC5')
QC5 = fix('QC5', QC5, [("Each poster is a parchment card with a dark oak frame, top to bottom:", PAPERS + " Each poster, top to bottom:")])
SQ5 = fix('SQ5', SQ5, [
    ("each a parchment tab with a coloured top edge in its difficulty's colour,", "each a small tab of its quest's own notice paper (the Elven Woods' pale green, the Wolfkin Tribes' rough brown-grey, the Southern Isles' saffron, the company's plain cream) with a coloured top edge in its difficulty's colour,"),
    ("one tall parchment card with a dark oak frame, its painted window filling the card's top half, top to bottom: a brown-grey faction banner with a white fang and \"Wolfkin Tribes\";",
     "one tall quest notice on the Wolfkin Tribes' own paper: rough light brown-grey paper like scraped hide, its edges ragged, three claw scratches along its border, tied at the top with a cord to a bone fang, its frame brown-grey; its painted window filling the card's top half; top to bottom: a brown-grey banner with a white bone fang and \"Wolfkin Tribes\";"),
])

# the designer: "why is the raid on hold / thrall escape doesnt have the same info as the other quests?" In v5 a threat is a full quest card
# (events/threats.ts makeThreatQuest: foes, pay, odds) plus its deadline and the consequence printed on it (a raid takes 2x its pay; an
# escape loses the runaway). Claude had cut their facts; they now carry the same as the others.
import re
THREATS = ('6. "Raid on the Hold": a threat poster with a timer chip "1 week"; an orange pill with three small white skulls alone and "Lv 8"; '
           'the company\'s stone fort at night, narrow straight slit windows, bandit torches at its walls, rough grown bandits in fur caps with clubs; '
           'weak: a yellow lightning bolt, green triangle; resists: a wind swirl, red triangle; no mods; route, fought in the Hold\'s own rooms: '
           'a bandit\'s head, a bandit\'s head, a larger glowing bandit chief\'s head; seal "81%"; heart "15%"; reward: coin "90"; and a red row '
           '"If nobody goes" with two red-edged chips, a plain gold coin "180" and a bunch of green herbs "60"; three seat circles.\n'
           '7. "Thrall Escape": a threat poster with a timer chip "1 week"; a blue pill with two small white skulls alone and "Lv 7"; a broken iron '
           'chain on a muddy forest path, its links lying in a loose line, footprints leading into the trees; weak: a flame, green triangle; '
           'resists: none; no mods; route: a brown pawprint, a bandit\'s head, a bandit\'s head; seal "70%"; heart "20%"; reward: the small square '
           'face of the runaway, a grown man in his thirties with a shaved head, brought back; and a red row "If nobody goes" with the same face '
           'greyed; two seat circles.\n')
QC5, n = re.subn(r'6\. "Raid on the Hold":.*?\n7\. "Thrall Escape":.*?\n', THREATS, QC5, flags=re.S)
assert n == 1, 'threat rows'
QC5 = fix('QC5', QC5, [
    ("The threat posters (6 and 7) have dark red flame-edged frames and no difficulty pill, no weak and resist row, no route and no heart.",
     "The threat posters (6 and 7) carry every fact the other posters carry, plus their timer chip and a red row of what is lost if nobody goes."),
])
