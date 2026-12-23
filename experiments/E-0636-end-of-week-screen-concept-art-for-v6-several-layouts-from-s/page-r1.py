# E-0636 round 1: the page tab on the Quest concept art page (E-0607 page.py). Usage: page-r1.py <E-0607 folder>
import json, sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); PG = sys.argv[1]; TAB = 'weekend-1'
T = {'R1A': ("A: night over the fort", "No separate screen: night falls on the fort you already see, and each piece of news hangs in the room where it happened. Weak spot: the people are small. After Fallout Shelter, Arknights, This War of Mine."),
     'R1B': ("B: the evening in the Mess Hall", "The company sits together at the week's end. Whoever has news stands in front, the pose showing what happened; the rest eat behind. Weak spot: the same hall every week. After Hades, Baldur's Gate 3, Wildermyth."),
     'R1C': ("C: the company's cards", "Everyone as small quiet cards; the ones who changed rise out of the rows. Holds 50 units. Weak spot: the closest to a list. After Darkest Dungeon, XCOM 2, Football Manager."),
     'R1D': ("D: star of the week", "The best week gets the big splash, everything else small at the right. Weak spot: may go stale, and someone must be picked every week. After Two Point Hospital, Game Dev Story."),
     'R1E': ("E: a strip of moments", "The week as four painted panels, good news warm and trouble cold. Weak spot: a picture page right before the newspaper. After Six Ages, Wildermyth.")}
os.makedirs(f'{PG}/raw/page/img/{TAB}', exist_ok=True); os.makedirs(f'{HERE}/samples', exist_ok=True); pics = []
for k, (t, q) in T.items():
    if not os.path.exists(f'{HERE}/raw/pics/{k}.png'): continue
    im = Image.open(f'{HERE}/raw/pics/{k}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/{TAB}/{k}.jpg', quality=88); im.save(f'{HERE}/samples/{k}.jpg', quality=86)
    pics.append({"f": k, "t": t, "q": q})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != TAB]
r.append({"id": TAB, "name": "End of week, round 1: five designs from scratch", "pics": pics,
 "brief": ["Your note: \"v5 end of screen is bad\", \"many information are kinda not useflu\", \"so design from scratch several options\".",
           "All five show the same week, so only the design differs. Kept: level-ups, a level-up held back by Morale, the hurt, a newcomer, a faction gift, gold, Prestige toward the next prize, goods about to run out, two or three merc lines. Cut: every good's change, skill XP, output per building, average Morale, routine notes, the quest's result (just shown) and the week's news (the paper is next).",
           "The screen fills itself in over 2 or 3 seconds, with no pages to click. From a survey of 25 games (E-0636 research-week-end.md)."],
 "ask": ["Which one, or which parts of which? Anything shown that is still not useful, or missing?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r), [x['f'] for x in pics])
