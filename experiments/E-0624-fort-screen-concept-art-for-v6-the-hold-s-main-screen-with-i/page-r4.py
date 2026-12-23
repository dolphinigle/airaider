# E-0624 round 4 (pt 2067): the page tab. Usage: page-r4.py <E-0607 folder>
import json, sys, os
from PIL import Image
E24 = os.path.dirname(os.path.abspath(__file__)); PG = sys.argv[1]
T = {'R4A': ("A: v5 polished", "v5's full top bar; RimWorld-style goods column at the left (about 30 rows, each with its weekly change, scrolling); the units at the right, faces two across grouped by workplace, filters and sort, scrolling for 40 or more; the menus along the bottom, Build first; only the four layer icons at the bottom right."),
     'R4B': ("B: the full goods list open", "The Goods tab opens the full list at the left over the fort's left side: seventeen groups in three columns, every good with its stock and weekly change, a search field."),
     'R4C': ("C: units as cards (Sultan's Game), menus at the right", "The units as a scrolling row of portrait cards along the bottom, the menus as a column down the right edge, the layer icons in the bottom-right corner.")}
os.makedirs(f'{PG}/raw/page/img/fortscreen-4', exist_ok=True); pics = []
for k, (t, q) in T.items():
    im = Image.open(f'{E24}/raw/pics/{k}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/fortscreen-4/{k}.jpg', quality=88); im.save(f'{E24}/samples/{k}.jpg', quality=86)
    pics.append({"f": k, "t": t, "q": q})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'fortscreen-4']
r.append({"id": "fortscreen-4", "name": "Fort screen, round 4: v5 polished, and the cards mock", "pics": pics,
 "brief": ["Your notes (pt 2067): base on v5 and polish: A's goods column with the change, C's unit list made better and scrollable for 50 or more, the menus at the bottom, only the layer symbols at the bottom right, v5's top bar, no alert tabs; the full list on the left; and a mock with the units as cards at the bottom and the menus at the right.", "Quick and dirty."],
 "ask": ["A or C? What to change?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r))
