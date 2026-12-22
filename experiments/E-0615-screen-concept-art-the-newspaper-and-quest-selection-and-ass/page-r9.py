# E-0615 round 9: the page tab (Quest concept art page): the no-events paper in the common layout, the rearranged quest cards.
import json, sys
from PIL import Image
E15, PG = sys.argv[1], sys.argv[2]
for s, f in {'PFDf': 'paper-no-events', 'QC9': 'board'}.items():
    im = Image.open(f'{E15}/raw/pics/{s}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/screens-9/{f}.jpg', quality=88); im.save(f'{E15}/samples/{s}.jpg', quality=86)
pics = [
 ('paper-no-events', "The paper, a week with no events", "The same layout as every week: the lead slot holds an ordinary unrelated story ('The Old Mill at Ashford Turns Again'), a brown-ink drawing filling the usual frame with its title over it and a line of story under it; no merc comment (mercs speak only about the company's events). The right column is only This Week, Coming Up and the button; the empty minor-news column holds the filler. The picture was drawn in colour first and redrawn in brown ink."),
 ('board', "Quest selection: the cards rearranged", "On each card the squad size sits on the picture's top-right, the win seal beside the name, and the bottom row holds only the injury chance and the reward with its counts (and a captive's face with its stars on Robbers' Woods)."),
]
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'screens-9']
r.append({"id": "screens-9", "name": "Screens, round 9: the no-events week, cards rearranged",
 "pics": [{"f": f, "t": t, "q": q} for f, t, q in pics],
 "brief": ["Your notes (pt 2024): an ordinary story for the no-events week, no merc comment on it, the same layout as the other weeks; the quest card rearranged, the squad size moved up.",
           "Checks: every label right, no crosses, everyone adult."],
 "ask": ["Are the paper, quest selection and assignment done?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r))
