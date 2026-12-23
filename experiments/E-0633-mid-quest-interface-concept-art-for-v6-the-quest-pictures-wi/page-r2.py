# E-0633 round 2: the page tab on the Quest concept art page (E-0607 page.py). Usage: page-r1.py <E-0607 folder>
import json, sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); PG = sys.argv[1]; TAB = 'midquest-2'
T = {'R2C': ("The fight", "R1C with your notes: the quest's title at the top; at the top-left the mercs this quest boosts or hampers (Maren up: the skeletons are weak to her Spirit; Tamsin down: they resist her Physical arrows) beside the two mods; the cards clearer: HP as 42/48, then kills, damage dealt (a sword and its number, no yellow bar), Hesk's injury, and the battle item; Loot and Win labelled at the right."),
     'R2K': ("The curio check", "The same interface, plus R1K3's band: the roll runs from left to right; the first third cold iron (fail), a gold line it has to pass, then hot gold (pass), 68%; the spark drawn just reaching the line.")}
os.makedirs(f'{PG}/raw/page/img/{TAB}', exist_ok=True); os.makedirs(f'{HERE}/samples', exist_ok=True); pics = []
for k, (t, q) in T.items():
    im = Image.open(f'{HERE}/raw/pics/{k}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/{TAB}/{k}.jpg', quality=88); im.save(f'{HERE}/samples/{k}.jpg', quality=86)
    pics.append({"f": k, "t": t, "q": q})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != TAB]
r.append({"id": TAB, "name": "Mid-quest interface, round 2: layout C, the check past a line", "pics": pics,
 "brief": ["Your notes (pt 2117): \"R1C seems to be the closest ... the info on the bottom should be clearer, in particular that yellow gauge thing seems to be misleading. the above instead of necropolis should be title of the quest. the icon below should indicate i think mercs that are buffed/debuffed by the quest ... for the curio, keep the same interface. the only change is the curio check. R1K3 seems to be best ... theres a line it has to surpass.\"", "I read \"the icon below\" as the top-left icons (the hammer and the bow were the foes' weakness and resistance); the yellow bar was the damage dealt."],
 "ask": ["What to change?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r), [x['f'] for x in pics])
