# E-0624 round 2 (pt 2064): the page tab, six fresh designs in one Civilization-like frame. Usage: page-r2.py <E-0607 folder> [ids...]
import json, sys, os
from PIL import Image
E24 = os.path.dirname(os.path.abspath(__file__)); PG = sys.argv[1]
T = {
 'R2A': ("A: the ledger book", "An open book on the left: goods on one page (a dense grid of every good, by maker group), the units' faces on the other."),
 'R2B': ("B: bottom console", "A strategy-game console along the bottom: the goods grid with category tabs, the selected room (picture, workers, output, upgrade), the units' faces; the fort above, edge to edge."),
 'R2C': ("C: the fort is the goods list", "No goods panel: each room shows the goods it makes with their stock; a ribbon under the top bar lists only what runs short. The units' faces in a slim column on the right."),
 'R2D': ("D: drawers", "The fort full screen; the goods and the units in pull-out drawers from the left and right edges, each closable."),
 'R2E': ("E: pinned goods and a full ledger", "The goods the player pinned sit in the top bar; the full ledger (every good, search, categories, pins) opens over the fort on demand, shown open here. The units' faces in a slim right column."),
 'R2F': ("F: side rails", "Two slim icon rails: goods by maker group with totals (a group opens as a flyout with its goods), the units' faces in one scrolling column."),
}
ids = sys.argv[2:] or list(T)
os.makedirs(f'{PG}/raw/page/img/fortscreen-2', exist_ok=True)
pics = []
for k in ids:
    im = Image.open(f'{E24}/raw/pics/{k}.png').convert('RGB')
    im.save(f'{PG}/raw/page/img/fortscreen-2/{k}.jpg', quality=88); im.save(f'{E24}/samples/{k}.jpg', quality=86)
    pics.append({"f": k, "t": T[k][0], "q": T[k][1]})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'fortscreen-2']
r.append({"id": "fortscreen-2", "name": "Fort screen, round 2: six fresh designs (quick and dirty)", "pics": pics,
 "brief": ["Your notes (pt 2064): too much wasted space; over 100 goods (v5 has 122 in 17 groups); the unit cards' name, icon and health bar waste room; start fresh, several designs, quick and dirty; the menus and Build at the bottom, the view controls at the bottom right, like Civilization.",
  "Every design shares that frame: the numbers in a slim top bar with End Week, the menus along the bottom with Build first, the view controls in the bottom-right corner (a small overview of the fort, the layers, front, labels, zoom). They differ in how the goods and the units are held. Units are faces only, with level, workplace and thrall, hurt and idle marks on the corners.",
  "Quick and dirty: no prompt readers; the goods' small numbers are made up."],
 "ask": ["Which directions are worth pursuing, and what to mix?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r))
