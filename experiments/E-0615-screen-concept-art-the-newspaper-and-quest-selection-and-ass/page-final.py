# E-0615 finals: the six final screens into docs/img/concept-art/screens/, samples/, and the page tab "Screens, final".
# Usage: python3 page-final.py <E-0615 dir> <E-0607 dir> <repo root>
import json, sys, os
from PIL import Image
E15, PG, ROOT = sys.argv[1:4]
FINALS = [  # (picture, docs name, tab title, caption)
    ('FPA-s', 'paper-1-quiet-week', 'The paper: a quiet week',
     "A small lead (First Frost, no cast, the quartermaster's comment), two minor news tiles in one column, and the spare space "
     "filled with the paper's own filler: engraved adverts and unrelated news, their words in a pale tea brown."),
    ('FPBf', 'paper-2-company-week', 'The paper: a week about the company',
     "The lead (Brawl in the Mess Hall) with its cast as outlined sprites standing on the picture: an orc, a bearded merc and a thrall "
     "kitchen hand; three minor news tiles with their casts, the third running off the column (it scrolls); no filler, the page is full."),
    ('FPEf', 'paper-3-no-events-week', 'The paper: a week with no events',
     "The lead slot holds an unrelated story as a brown-ink picture only (the old mill), no title, no comment, grey bars where its text "
     "would go; the empty minor-news column holds the filler."),
    ('FPPf', 'paper-4-news-popup', 'Click a story: the popup',
     "Clicking a minor news tile (New Lovers) opens it large over the dimmed paper: its picture with the title over it and its cast "
     "as sprites, the story line, the two mercs' faces and names with their chips, Close."),
    ('FQBf', 'quest-1-selection', 'Quest selection',
     "Six notices three across, the seventh below (the grid scrolls), each on its giver's own paper with a brass pin; one fixed "
     "layout: banner, picture with difficulty and seats, the win stamp over its corner, the injury heart under it, name and foes row, "
     "the route with each check's outcome badge, the rewards with counts. The map with a point and a line to a small tag for each quest."),
    ('FASf', 'quest-2-assignment', 'Assignment',
     "The quest tabs on their own papers (they scroll right past six); the Snow Wastes notice at the left with the same numbers as the "
     "board; the stage, the seats and the summary in the middle; the game's unit selector at the right (icon filters, one sort button, "
     "sorted by Survival). Odo and Tamsin are the lovers of the paper's popup."),
]
dst = f'{ROOT}/docs/img/concept-art/screens'; os.makedirs(dst, exist_ok=True)
tab = f'{PG}/raw/page/img/screens-final'; os.makedirs(tab, exist_ok=True)
for pic, name, t, q in FINALS:
    im = Image.open(f'{E15}/raw/pics/{pic}.png').convert('RGB')
    im.save(f'{dst}/{name}.jpg', quality=90); im.save(f'{tab}/{name}.jpg', quality=88); im.save(f'{E15}/samples/{pic}.jpg', quality=86)
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'screens-final']
r.append({"id": "screens-final", "name": "Screens, final",
 "pics": [{"f": name, "t": t, "q": q} for _, name, t, q in FINALS],
 "brief": ["Your note (pt 2033): the final versions of the paper and the quest screens.",
           "One week across the set: Week 14, the same calendar and Coming Up on every paper, the same Snow Wastes numbers on the board "
           "and in assignment, the same lovers in the paper and the roster.",
           "Fixed from the accepted rounds: the filler's words pale; the gate badge flat-topped; the assignment tabs on their own papers; "
           "the assignment card in the board's layout; the popup's cast as sprites; crosses (a vest's lacing, a mill wheel's hub) edited out.",
           "Checks: every label right, no placeholder print except the no-events bars, no crosses, everyone adult (Haiku reads)."],
 "ask": ["Anything to change before these go in as the reference?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r), 'tabs')
