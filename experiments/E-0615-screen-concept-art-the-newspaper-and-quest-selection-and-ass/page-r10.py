# E-0615 round 10: the page tab (Quest concept art page): the no-events story as a picture only, the cards on one fixed layout.
import json, sys
from PIL import Image
E15, PG = sys.argv[1], sys.argv[2]
for s, f in {'PFE': 'paper-no-events', 'QC10': 'board'}.items():
    im = Image.open(f'{E15}/raw/pics/{s}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/screens-10/{f}.jpg', quality=88); im.save(f'{E15}/samples/{s}.jpg', quality=86)
pics = [
 ('paper-no-events', "The paper, a week with no events", "The unrelated story is a picture only (the old mill, in brown ink), with no title and no words, and grey placeholder bars under it where its text would be. The rest as in round 9."),
 ('board', "Quest selection: one layout for every card", "Every card in the same order: banner; picture with the difficulty at its top-left and the squad size at its top-right; name; the win chance and the injury chance side by side; weak and resist, then the mods on the same row; the route; the rewards with their counts."),
]
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'screens-10']
r.append({"id": "screens-10", "name": "Screens, round 10: the no-events picture, one card layout",
 "pics": [{"f": f, "t": t, "q": q} for f, t, q in pics],
 "brief": ["Your notes (pt 2025): the no-events story a picture only with placeholder bars; every card the same layout, the win and injury chances side by side.",
           "Checks: every label right, no crosses, everyone adult."],
 "ask": ["Are the paper, quest selection and assignment done?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r))
