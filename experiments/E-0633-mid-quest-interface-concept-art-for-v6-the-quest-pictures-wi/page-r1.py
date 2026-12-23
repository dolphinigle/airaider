# E-0633 round 1: the page tab on the Quest concept art page (E-0607 page.py). Usage: page-r1.py <E-0607 folder>
import json, sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); PG = sys.argv[1]; TAB = 'midquest-1'
T = {'R1A': ("A: four corners", "Name and route at the top-left, controls and loot at the top-right, odds and the foes' weak, resist and mods at the top centre, three small merc cards at the bottom-left (HP, injury, kills, item, damage dealt). After Honkai Star Rail, Epic Seven, Kingdom Rush."),
     'R1B': ("B: one top ribbon", "Everything about the run in one see-through band along the top; each merc's facts on a small plate under its feet. The most picture. After Slay the Spire, Banner Saga."),
     'R1C': ("C: a bottom strip", "Three merc cards and the loot and odds in a see-through strip along the bottom; route at the top centre, controls at the top-right, the foes' traits at the top-left. After AFK Arena, Darkest Dungeon 2."),
     'R1D': ("D: side columns", "The mercs in a column at the left by the squad, the foes' traits and the odds in a column at the right by the foes; route at the top centre, loot at the bottom-right. After Octopath, TFT."),
     'R1K1': ("Skill check 1: a dial card", "A parchment check card in the sky above the forge: the merc's face, Smithing 7 against 6, 68%, the stake; a round dial, pass green and fail red, the needle spinning."),
     'R1K2': ("Skill check 2: two cards and a scale", "The merc's card against the curio's card, a balance between them tipped to the merc, 68% under it, the stake below."),
     'R1K3': ("Skill check 3: a tempering bar", "A see-through band across the sky: the merc and his skill at the left, a long bar hot gold for pass and cold iron for fail with a spark racing along it, the stake at the right; the blade on the anvil glows, tied to it.")}
os.makedirs(f'{PG}/raw/page/img/{TAB}', exist_ok=True); os.makedirs(f'{HERE}/samples', exist_ok=True); pics = []
for k, (t, q) in T.items():
    im = Image.open(f'{HERE}/raw/pics/{k}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/{TAB}/{k}.jpg', quality=88); im.save(f'{HERE}/samples/{k}.jpg', quality=86)
    pics.append({"f": k, "t": t, "q": q})
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != TAB]
r.append({"id": TAB, "name": "Mid-quest interface, round 1: four layouts and three skill checks", "pics": pics,
 "brief": ["Your note: \"next i think is the mid-quest UI ... we had the midquest concept art done but withtou the ui\"; earlier (pt 1952): \"pls check v5 for what infos to show. in particular, the skill check ui you have there where its just a bar above is not great.\"",
           "The information is v5's (the route, odds, the foes' weak, resist and mods, speed, Auto, pause, skip, log; per merc HP, injuries, kills, battle item, damage dealt; the loot so far); the look is new, in the fort's finish (see-through shades, rarity faces). The four layouts come from a survey of 25 games' watched-battle screens (E-0633 research-hud.md). Quick and dirty, drawn over the accepted crypt pictures."],
 "ask": ["Which layout, and which skill check? What to change?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r), [x['f'] for x in pics])
