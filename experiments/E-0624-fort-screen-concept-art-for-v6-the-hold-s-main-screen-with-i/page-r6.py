# E-0624 round 6: the page tab. Usage: page-r6.py <E-0607 folder> <point>
import json, sys, os
from PIL import Image
E24 = os.path.dirname(os.path.abspath(__file__)); PG, PT = sys.argv[1], sys.argv[2]
T = {'R6A': ("A: one row of cards", "Icon-only menus at the left (Build shown hovered, its word sliding out); the layer switch at the fort's top right under the top bar; the goods column all the way down the right; the cards from the left edge with their filters, sort and buttons in a strip at the tray's left; no backdrops, only a dark see-through shade, the top bar too."),
     'R6B': ("B: two rows of cards", "The same with the cards in two rows; the button at the tray's left expands up and down."),
     'R6C': ("C: the full goods list, aligned", "The goods list expanded at the right on a strict grid: three equal columns of group blocks, each block's icon, stock, change and mark in aligned columns.")}
os.makedirs(f'{PG}/raw/page/img/fortscreen-6', exist_ok=True); pics = []
for k, (t, q) in T.items():
    if not os.path.exists(f'{E24}/raw/pics/{k}.png'): continue
    im = Image.open(f'{E24}/raw/pics/{k}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/fortscreen-6/{k}.jpg', quality=88); im.save(f'{E24}/samples/{k}.jpg', quality=86)
    pics.append({"f": k, "t": t, "q": q})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'fortscreen-6']
r.append({"id": "fortscreen-6", "name": "Fort screen, round 6: slimmer, see-through", "pics": pics,
 "brief": [f"Your notes (pt {PT}): icon-only menus that extend on hover; the layer switch at the fort's top right so the goods run all the way down; the cards from the left edge, filters at their left; two rows as an option; no backdrops; the large goods list aligned.", "Quick and dirty."],
 "ask": ["One row or two? What to change?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r), [x['f'] for x in pics])
