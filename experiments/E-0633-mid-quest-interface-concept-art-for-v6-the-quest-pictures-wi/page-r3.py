# E-0633 round 3: the page tab (E-0607 page.py). Usage: page-r3.py <E-0607 folder>; adds the pictures that exist.
import json, sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); PG = sys.argv[1]; TAB = 'midquest-3'
T = {'R3A': ("Boost and hamper A: a badge on the face", "Maren's face carries the Spirit icon in a green badge with an up arrow (the foes are weak to her Spirit); Tamsin's the Physical icon in a red badge with a down arrow (they resist her Physical). Hesk nothing. The top-left keeps only the quest's two mods."),
     'R3B': ("Boost and hamper B: a tab on the card", "A small bookmark tab on the card's top edge: green with the Spirit icon and \"Weak\" on Maren's, red with the Physical icon and \"Resists\" on Tamsin's."),
     'R3C': ("Boost and hamper C: on the damage", "The damage pair itself: the sword becomes the damage type's icon with an arrow, the number green (boosted) or red (hampered)."),
     'R3BI': ("The boss appears", "The stage and interface dimmed; the boss's splash large at the right; at the left Boss · Skeletons, his name, his ability and its rule, his two mods with their effects (examples, not v5 data), Click to begin. As v5's boss intro."),
     'R3BF': ("The boss's defeat: the impact freeze frame", "The instant the killing blow lands, held: the scene stark black and red in silhouettes, only the strike in colour, a frozen shockwave and speed lines; the boss bar at its last red sliver; the interface in its own colours."),
     'R3BK': ("The boss's defeat: the held frame after", "Just after the blow, still held: 1,284 with a CRIT stamp, the boss bar shattering, a cut-in band with Hesk's splash and his move, everyone else waiting.")}
os.makedirs(f'{PG}/raw/page/img/{TAB}', exist_ok=True); pics = []
for k, (t, q) in T.items():
    if not os.path.exists(f'{HERE}/raw/pics/{k}.png'): continue
    im = Image.open(f'{HERE}/raw/pics/{k}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/{TAB}/{k}.jpg', quality=88); im.save(f'{HERE}/samples/{k}.jpg', quality=86)
    pics.append({"f": k, "t": t, "q": q})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != TAB]
r.append({"id": TAB, "name": "Mid-quest interface, round 3: boosts on the cards, the boss", "pics": pics,
 "brief": ["Your notes: \"dont show the unit icons on top left. The buff/debuff should be shown down somewhere, can you mock it. -- looks good otherwise.\" Then: \"oh i want you to mock the interface too when a boss appears and their splash in on screen, like in v5.\" \"and mock the critical moment when the boss is defeated\" \"the freeze frames*\"", "Three places on the cards for the boost and hamper; the boss's intro and two freeze frames of its defeat, on the crypt boss in layout C."],
 "ask": ["Which boost and hamper? What to change on the boss?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r), [x['f'] for x in pics])
