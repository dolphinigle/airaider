# E-0624: the page tab for the paper's faces in the rarity look (make-paper.py). Usage: page-paper.py <E-0607 folder>
import json, sys, os
from PIL import Image
E24 = os.path.dirname(os.path.abspath(__file__)); PG = sys.argv[1]; TAB = 'paper-rarity'
T = {'PA1m': ("The quiet week", "The lead's speaker, Uncommon+ (green and blue stripes)."),
     'PA2m': ("The company week", "The lead's speaker, Rare (blue)."),
     'PA4m': ("The news popup", "Odo Common (warm grey), Tamsin Rare (blue), the same rarities as on the squad and fort screens.")}
os.makedirs(f'{PG}/raw/page/img/{TAB}', exist_ok=True); pics = []
for k, (t, q) in T.items():
    im = Image.open(f'{E24}/raw/pics/{k}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/{TAB}/{k}.jpg', quality=88); im.save(f'{E24}/samples/{k}.jpg', quality=86)
    pics.append({"f": k, "t": t, "q": q})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != TAB]
r.append({"id": TAB, "name": "The paper's faces in the rarity look", "pics": pics,
 "brief": ["Your note: \"yes fix the newspaper\". The paper's four framed faces (the lead's speaker on two papers, Odo and Tamsin in the popup) lose their brass frames for the rarity look; everything else on each paper is the final, untouched."],
 "ask": ["Replace the finals with these?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r), [x['f'] for x in pics])
