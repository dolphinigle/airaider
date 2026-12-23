# E-0636 round 2: the page tab on the Quest concept art page. Usage: page-r2.py <E-0607 folder>; prints the tab's text for edit_version.
import json, sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); PG = sys.argv[1]; TAB = 'weekend-2'
T = {'R2F': ("F: the ones who grew", "Everyone who levelled gets a splash panel, up to four; more than that, the rest are small faces. What we earned and what to fix sit in the strip below."),
     'R2F1': ("F in a quiet week", "One level-up gets the whole screen, and with nothing to fix the strip shows only gold and Prestige."),
     'R2C': ("C: the company's cards, cut down", "The whole company as small quiet cards, the ones who levelled risen in front."),
     'R2A': ("A: night over the fort, cut down", "No separate screen: the ones who levelled glow in their rooms, the ones to help have an amber note."),
     'R2G': ("G: pay day", "The week's gold on the treasury table, Prestige filling a jar toward the next prize, the level-ups as cards beside it.")}
os.makedirs(f'{PG}/raw/page/img/{TAB}', exist_ok=True); pics = []
for k, (t, q) in T.items():
    if not os.path.exists(f'{HERE}/raw/pics/{k}.png'): print('MISSING', k); continue
    im = Image.open(f'{HERE}/raw/pics/{k}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/{TAB}/{k}.jpg', quality=88); im.save(f'{HERE}/samples/{k}.jpg', quality=86)
    pics.append({"f": k, "t": t, "q": q})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != TAB]
r.append({"id": TAB, "name": "End of week, round 2: nothing the paper already tells", "pics": pics,
 "brief": ["Your note: \"pls read the newspaper first. this should not overlap (too much) with it\".",
           "Gone, because the paper tells it: who joined, gifts, injuries, relationships, buildings, the quest. Also gone: the evening scene (the paper's moment of the week) and the painted panels (the paper's stories).",
           "Left, because the paper never shows it: who levelled and in which skill, the week's gold, Prestige toward the next prize, and what to fix (a level-up held back by Morale, a finished lesson, goods about to run out)."],
 "ask": ["Which one? Is anything still in the wrong screen?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r), [x['f'] for x in pics])
