# E-0624 round 5 (pt 2071): the page tab. Usage: page-r4.py <E-0607 folder>
import json, sys, os
from PIL import Image
E24 = os.path.dirname(os.path.abspath(__file__)); PG = sys.argv[1]
T = {'R5A2': ("A: cards at the bottom, menus left, goods right", "The units as cards along the bottom with the quest selector's filters and one sort button (here by Nature: each card shows its Nature level; level and workplace on the face), a collapse handle; the menus down the left; the goods column at the right, smaller, no scrollbar, with the weekly change and v5's shortage and out marks; only the four layer icons at the bottom right. Top bar: no pips, the next upcoming event, Control named."),
     'R5B2': ("B: the goods list expanded, the tray collapsed", "The goods column's expand arrow (or the Goods button) opens the full list at the right: seventeen groups, every good with stock, change and marks; the card tray collapsed to its header row.")}
os.makedirs(f'{PG}/raw/page/img/fortscreen-5', exist_ok=True); pics = []
for k, (t, q) in T.items():
    im = Image.open(f'{E24}/raw/pics/{k}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/fortscreen-5/{k}.jpg', quality=88); im.save(f'{E24}/samples/{k}.jpg', quality=86)
    pics.append({"f": k, "t": t, "q": q})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'fortscreen-5']
r.append({"id": "fortscreen-5", "name": "Fort screen, round 5: cards at the bottom, goods at the right", "pics": pics,
 "brief": ["Your notes (pt 2071): the cards at the bottom, filterable and sortable like the quest selector, collapsible; menus left, goods right; the goods smaller, no scrollbar, with v5's shortage and out marks; the full list only when expanded; the top bar without the dots, the next upcoming event, Control explained (12 / 9 is Control against the thralls' Defiance).", "Quick and dirty."],
 "ask": ["What to change?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r))
