# E-0615 finals: the six final screens into docs/img/concept-art/screens/, samples/, and the page tab "Screens, final".
# Usage: python3 page-final.py <E-0615 dir> <E-0607 dir> <repo root>
import json, sys, os
from PIL import Image
E15, PG, ROOT = sys.argv[1:4]
FINALS = [  # (picture, docs name, tab title, caption)
    ('FPAi', 'paper-1-quiet-week', 'The paper: a quiet week (autumn, option A: the emblem)',
     "The masthead is the company's name with Paper after it: the season at its left as a painted emblem alone, the edition line at its right. A small lead (First Frost, no cast, the quartermaster's comment), two minor news tiles in one column, and the spare space "
     "filled with the paper's own filler: engraved adverts and unrelated news, their words in a pale tea brown."),
    ('FPBj', 'paper-2-company-week', 'The paper: a week about the company (winter, option A)',
     "Week 17 in winter: the emblem a snowy pine, the calendar starting in winter, Midwinter Feast this week and a Blizzard coming. The lead (Brawl in the Mess Hall) with its cast as outlined sprites standing on the picture: an orc, a bearded merc and a thrall "
     "kitchen hand; three minor news tiles with their casts, the third running off the column (it scrolls); no filler, the page is full."),
    ('FPEj', 'paper-3-no-events-week', 'The paper: a week with no events (spring, option A)',
     "Week 21 in spring: the emblem a blossoming tree, the calendar starting in spring, a Planting Fair and Spring Rains this week, a Late Frost coming. The lead slot holds an unrelated story as a brown-ink picture only (the old mill), no title, no comment, grey bars where its text "
     "would go; the empty minor-news column holds the filler."),
    ('FPPf', 'paper-4-news-popup', 'Click a story: the popup',
     "Clicking a minor news tile (New Lovers) opens it large over the dimmed paper: its picture with the title over it and its cast "
     "as sprites, the story line, the two mercs' faces and names with their chips, Close."),
    ('FQBg', 'quest-1-selection', 'Quest selection',
     "Six notices three across, the seventh below (the grid scrolls), each on its giver's own paper with a brass pin; one fixed "
     "layout: banner, picture with difficulty and seats, the win stamp over its corner, the injury heart under it, name and foes row, "
     "the route with each check's outcome badge, the rewards with counts. The map with a point and a line to a small tag for each quest."),
    ('FASg', 'quest-2-assignment', 'Assignment',
     "The quest tabs on their own papers (they scroll right past six); the Snow Wastes notice at the left with the same numbers as the "
     "board; the stage, the seats and the summary in the middle; the game's unit selector at the right (icon filters, one sort button, "
     "sorted by Survival). Odo and Tamsin are the lovers of the paper's popup."),
    ('FQE', 'quest-3-early-board', 'Quest selection, early game',
     "Week 2, three quests: the same grid and poster size, one row, the board bare below it; three points on the map. A mod is an "
     "icon with no word; hovering it names it (the pointer on Old Barrow's Thorns)."),
    ('FQC', 'quest-4-complications', 'Quest selection, a week of complications',
     "Week 18. Ongoing conditions as a badge on the picture's bottom-left with what they change: Blizzard over the north (foes up), "
     "Dread Fog (the squad starts hurt), Favourable Omens (gold up), Blood Moon (foes up, rewards up). A faction's request (needs an elf) "
     "as a gold-ringed icon, its tooltip open. Favour in the rewards, gained in green and lost in red; Border Skirmish is a conflict quest "
     "for the Wolfkin against the Elven Woods (the red ribbon), so it costs Elven favour."),
]
MURALS = [  # option B, on the page and in samples only until the designer picks
    ('FPAm', 'paper-1-mural', 'Option B, autumn: a season mural behind the title', "The emblem gone; a painted autumn wood across the whole masthead band, faded toward cream behind the title so it reads."),
    ('FPBm', 'paper-2-mural', 'Option B, winter', "Snowy hills, pines and a frozen river behind the title."),
    ('FPEm', 'paper-3-mural', 'Option B, spring', "Green meadows and blossoming trees behind the title."),
]
dst = f'{ROOT}/docs/img/concept-art/screens'; os.makedirs(dst, exist_ok=True)
tab = f'{PG}/raw/page/img/screens-final'; os.makedirs(tab, exist_ok=True)
for pic, name, t, q in FINALS:
    im = Image.open(f'{E15}/raw/pics/{pic}.png').convert('RGB')
    im.save(f'{dst}/{name}.jpg', quality=90); im.save(f'{tab}/{name}.jpg', quality=88); im.save(f'{E15}/samples/{pic}.jpg', quality=86)
for pic, name, t, q in MURALS:
    im = Image.open(f'{E15}/raw/pics/{pic}.png').convert('RGB'); im.save(f'{tab}/{name}.jpg', quality=88); im.save(f'{E15}/samples/{pic}.jpg', quality=86)
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'screens-final']
r.append({"id": "screens-final", "name": "Screens, final",
 "pics": [{"f": name, "t": t, "q": q} for _, name, t, q in FINALS + MURALS],
 "brief": ["Your notes (pts 2033, 2039, 2040, 2047, 2049): the final versions of the paper and the quest screens; an early board with three quests; mods as icons named on hover; the masthead the company's name plus Paper, Edition over Week 14 printed on the paper; the season at the masthead's left; a board of complications (accepted); the season as the emblem alone (A) or a mural behind the title (B), the three papers in autumn, winter and spring.",
           "One week across the set: Week 14, the same calendar and Coming Up on every paper, the same Snow Wastes numbers on the board "
           "and in assignment, the same lovers in the paper and the roster; the early board is Week 2.",
           "Fixed from the accepted rounds: the filler's words pale; the gate badge flat-topped; the assignment tabs on their own papers; "
           "the assignment card in the board's layout; mods as icons; the popup's cast as sprites; crosses (a vest's lacing, a mill wheel's hub) edited out.",
           "Checks: every label right, no placeholder print except the no-events bars, no crosses, everyone adult (Haiku reads)."],
 "ask": ["The season: the emblem alone (A, the three papers above) or the mural behind the title (B, the last three)?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r), 'tabs')
