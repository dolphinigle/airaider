# E-0624 round 6: the page tab. Usage: page-r6.py <E-0607 folder> <point>
import json, sys, os
from PIL import Image
E24 = os.path.dirname(os.path.abspath(__file__)); PG, PT = sys.argv[1], sys.argv[2]
T = {'R8A': ("A: the goods list lying over the screen", "The full goods list lies on top of the screen from under the top bar to the bottom, covering the fort's right part and the cards' right part; nothing moves to make room. The cards' workplace is a plain icon."),
     'R8B': ("B: the early game", "Week 2, spring, the T1 fort with v5's opening rooms (Gate, Dormitory, Work Yard, War Room) and open plots; four mercs; five goods; Build, Goods, Quests, Paper and Map open, the other menus locked with a padlock (one hovered: Items, build a Warehouse); the top bar only the date with the next event, gold, prestige, morale and manpower.")}
os.makedirs(f'{PG}/raw/page/img/fortscreen-8', exist_ok=True); pics = []
for k, (t, q) in T.items():
    if not os.path.exists(f'{E24}/raw/pics/{k}.png'): continue
    im = Image.open(f'{E24}/raw/pics/{k}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/fortscreen-8/{k}.jpg', quality=88); im.save(f'{E24}/samples/{k}.jpg', quality=86)
    pics.append({"f": k, "t": t, "q": q})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'fortscreen-8']
r.append({"id": "fortscreen-8", "name": "Fort screen, round 8: the list over the screen, and the early game", "pics": pics,
 "brief": [f"Your notes (pt {PT}): icon-only menus that extend on hover; the layer switch at the fort's top right so the goods run all the way down; the cards from the left edge, filters at their left; two rows as an option; no backdrops; the large goods list aligned.", "Quick and dirty."],
 "ask": ["What to change?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r), [x['f'] for x in pics])
