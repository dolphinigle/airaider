# E-0624 round 6: the page tab. Usage: page-r6.py <E-0607 folder> <point>
import json, sys, os
from PIL import Image
E24 = os.path.dirname(os.path.abspath(__file__)); PG, PT = sys.argv[1], sys.argv[2]
T = {'R7A': ("A: round 6's B, no border behind the goods", "Two rows of cards from the left edge, the tray's buttons at its left; the goods column all the way down the right with no border, straight on the painting; icon-only menus; the layer switch at the fort's top right."),
     'R7B': ("B: the goods list expanded over the cards", "The full goods list runs from under the top bar to the bottom of the screen, over the right part of the card tray, the cards behind it.")}
os.makedirs(f'{PG}/raw/page/img/fortscreen-7', exist_ok=True); pics = []
for k, (t, q) in T.items():
    if not os.path.exists(f'{E24}/raw/pics/{k}.png'): continue
    im = Image.open(f'{E24}/raw/pics/{k}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/fortscreen-7/{k}.jpg', quality=88); im.save(f'{E24}/samples/{k}.jpg', quality=86)
    pics.append({"f": k, "t": t, "q": q})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'fortscreen-7']
r.append({"id": "fortscreen-7", "name": "Fort screen, round 7: B refined", "pics": pics,
 "brief": [f"Your notes (pt {PT}): icon-only menus that extend on hover; the layer switch at the fort's top right so the goods run all the way down; the cards from the left edge, filters at their left; two rows as an option; no backdrops; the large goods list aligned.", "Quick and dirty."],
 "ask": ["What to change?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r), [x['f'] for x in pics])
