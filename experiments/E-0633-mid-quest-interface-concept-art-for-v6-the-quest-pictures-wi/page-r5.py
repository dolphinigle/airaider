# E-0633 round 5: the page tab (E-0607 page.py). Usage: page-r3.py <E-0607 folder>; adds the pictures that exist.
import json, sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); PG = sys.argv[1]; TAB = 'midquest-5'
T = {'R5A': ("Cut-in A: a diagonal band", "On a big move, for about a second: a band slashes across the upper middle edged in the merc's rarity colour, her splash bursting past its edges, her name and the move along it; the stage dimmed and frozen under it."),
     'R5B': ("Cut-in B: a portrait panel", "A slanted panel slides in from the squad's side holding her splash from the waist up, a ribbon with her name and the move running from it toward the foes; the foes and the effect stay in view.")}
os.makedirs(f'{PG}/raw/page/img/{TAB}', exist_ok=True); pics = []
for k, (t, q) in T.items():
    if not os.path.exists(f'{HERE}/raw/pics/{k}.png'): continue
    im = Image.open(f'{HERE}/raw/pics/{k}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/{TAB}/{k}.jpg', quality=88); im.save(f'{HERE}/samples/{k}.jpg', quality=86)
    pics.append({"f": k, "t": t, "q": q})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != TAB]
r.append({"id": TAB, "name": "Mid-quest interface, round 5: the move cut-in", "pics": pics,
 "brief": ["Your note (pt 2122): \"i realize that \"final cleave\" with merc face thing was missing from mock, the occasional attack name plus splash banners. its in v5 too. pls mock it how youd like it to be in v6\"", "Two designs of mine on the crypt spirit fight, the priestess's Dawn Litany, in the agreed layout with R3B's tabs. Also noted: the boss intro moves on by itself on Auto; both freeze frames stand."],
 "ask": ["A or B, or neither? What to change?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r), [x['f'] for x in pics])
