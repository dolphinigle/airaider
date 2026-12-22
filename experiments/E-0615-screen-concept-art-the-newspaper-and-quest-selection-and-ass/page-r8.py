# E-0615 round 8: the page tab (Quest concept art page): the paper with no events, the board with reward counts and a captive's stars.
import json, sys
from PIL import Image
E15, PG = sys.argv[1], sys.argv[2]
for s, f in {'PFCf': 'paper-no-events', 'QC8': 'board'}.items():
    im = Image.open(f'{E15}/raw/pics/{s}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/screens-8/{f}.jpg', quality=88); im.save(f'{E15}/samples/{s}.jpg', quality=86)
pics = [
 ('paper-no-events', "The paper, a week with no events", "Nothing happened to the company, so the centre is one big unrelated story, a hand-drawn ink engraving with brown text ('Two-Headed Calf Born in Millbrook'), still ending with a merc's comment ('Twice the milk? No. Twice the trouble.'). The left column holds only filler. The picture first came out as a colour painting, and was redrawn as an engraving (a stone wall in place of a fence whose posts crossed its rails); a calendar tile's steeple became a plain round tower."),
 ('board', "Quest selection: reward counts and a captive's stars", "Every goods reward shows its count: grain 20, a gem 1, furs 12, crystal 2, logs 40. Robbers' Woods also gives a captive: a bandit's face with his stars under it (two). Off: the Ember Lair crown has no count."),
]
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'screens-8']
r.append({"id": "screens-8", "name": "Screens, round 8: a week with no events, reward counts",
 "pics": [{"f": f, "t": t, "q": q} for f, t, q in pics],
 "brief": ["Your notes (pt 2021): a paper for a week with no events; rewards with their counts; a captive or thrall reward with its star.",
           "Checks: every label right, no crosses after the fix, everyone adult."],
 "ask": ["Are the paper, quest selection and assignment done?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r))
