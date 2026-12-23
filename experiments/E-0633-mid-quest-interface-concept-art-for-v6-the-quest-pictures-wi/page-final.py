# E-0633 finals: the page tab (E-0607 page.py). Usage: page-r3.py <E-0607 folder>; adds the pictures that exist.
import json, sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); PG = sys.argv[1]; TAB = 'midquest-final'
T = {'F1': ("The fight", "Layout C: the quest's title and route at the top centre, the controls at the top-right, the quest's mods at the top-left; the bottom strip with the three merc cards (HP, kills, damage, injury, item) and the boosted and hampered mercs' tabs (Weak, Resists), the loot and the win odds."),
     'F2': ("A curio check", "The same interface, plus the check's band: the merc and his skill against the check's, the roll running from left to right past the line a third of the way along (a 68% pass), the stake at the right."),
     'F3': ("The boss appears", "The stage dimmed, the boss's splash, his kind, name, ability and mods; on Auto it moves on by itself, the gold line draining."),
     'F4': ("The boss's defeat: the impact freeze frame", "The killing blow held at the instant it lands."),
     'F5': ("The boss's defeat: the held frame after", "The damage with CRIT, the boss bar shattering, the cut-in."),
     'F6': ("The move cut-in", "On a big move, for about a second: the diagonal band edged in the merc's rarity colour, the splash bursting out of it, the name and the move."),
     'F7': ("A merc speaks", "At an important moment, here after a won fight with the fallen left lying: a plain parchment bubble over the speaker's head, its tail to him. Mercs speak after a fight, before a curio, never mid-strike.")}
os.makedirs(f'{PG}/raw/page/img/{TAB}', exist_ok=True); pics = []
for k, (t, q) in T.items():
    if not os.path.exists(f'{HERE}/samples/{k}-final.jpg'): continue
    im = Image.open(f'{HERE}/samples/{k}-final.jpg').convert('RGB'); im.save(f'{PG}/raw/page/img/{TAB}/{k}.jpg', quality=88)
    pics.append({"f": k, "t": t, "q": q})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != TAB]
r.append({"id": TAB, "name": "Mid-quest interface, final", "pics": pics,
 "brief": ["The final mid-quest interface (pts 2117, 2120, 2122, 2124, 2127): your picks from rounds 1-5 put together on the crypt quest."],
 "ask": ["Set these as the concept art?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r), [x['f'] for x in pics])
