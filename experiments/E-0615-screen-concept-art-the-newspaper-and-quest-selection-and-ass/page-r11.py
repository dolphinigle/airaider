# E-0615 round 11: the page tab (Quest concept art page): the cards with the win chance as a big stamp.
import json, sys
from PIL import Image
E15, PG = sys.argv[1], sys.argv[2]
im = Image.open(f'{E15}/raw/pics/QC11.png').convert('RGB'); im.save(f'{PG}/raw/page/img/screens-11/board.jpg', quality=88); im.save(f'{E15}/samples/QC11.jpg', quality=86)
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'screens-11']
r.append({"id": "screens-11", "name": "Screens, round 11: the win chance as a stamp",
 "pics": [{"f": "board", "t": "Quest selection: the win stamp", "q": "Under each card's picture the body splits in two: at the right the win chance as a big upright red wax stamp with the injury heart right under it; at the left the name, weak and resist with the mods, the route and the rewards. The same on every card. Off: the iron-door badge on Sunken Mill (a fail ends the quest) came out arched, like a tombstone; the captive on Robbers' Woods shows three stars."}],
 "brief": ["Your notes (pt 2028): the paper accepted; the win chance bigger, like a stamp on the right, the heart near it.", "Checks: every label right, no crosses, everyone adult."],
 "ask": ["Are quest selection and assignment done?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r))
