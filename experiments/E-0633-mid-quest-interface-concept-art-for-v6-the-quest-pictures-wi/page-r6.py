# E-0633 round 6: the page tab (E-0607 page.py). Usage: page-r3.py <E-0607 folder>; adds the pictures that exist.
import json, sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); PG = sys.argv[1]; TAB = 'midquest-6'
T = {'R6D1': ("Dialogue 1: a bubble on the stage", "A parchment speech bubble over the speaker's head, its tail to him, as v5's: \"Stay down this time!\""),
     'R6D2': ("Dialogue 2: a bubble from the card", "The line rises from the speaker's card in the bottom strip, his card lit while he speaks; nothing on the stage."),
     'R6D3': ("Dialogue 3: two mercs talking", "At the forge curio, two bubbles in turn: Tamsin \"Is it done yet?\", Hesk \"Almost. Hold the lamp.\"")}
os.makedirs(f'{PG}/raw/page/img/{TAB}', exist_ok=True); pics = []
for k, (t, q) in T.items():
    if not os.path.exists(f'{HERE}/raw/pics/{k}.png'): continue
    im = Image.open(f'{HERE}/raw/pics/{k}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/{TAB}/{k}.jpg', quality=88); im.save(f'{HERE}/samples/{k}.jpg', quality=86)
    pics.append({"f": k, "t": t, "q": q})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != TAB]
r.append({"id": TAB, "name": "Mid-quest interface, round 6: dialogue in the quest", "pics": pics,
 "brief": ["Your note: \"i forgot you need to also mock them saying dialogues inside quests\". v5 shows a merc's line as a short bubble (3-8 words) over the figure. Three ways, on the finals."],
 "ask": ["Which one? What to change?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r), [x['f'] for x in pics])
