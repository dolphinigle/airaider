"""Round 4 (D-1103 point 2242: "vibrant + colorful is best. but ensure you dont overspec"): the picked wording kept general, no colour named for any thing. The War Room through its four tiers in short words, and the Mine and Pillory Hall in the same closing lines (F)."""
import json, pathlib
H = pathlib.Path(__file__).resolve().parent; S = json.load(open(H.parents[1]/'v5/src/unitart/illustration-style.json'))
STYLE = 'Style: Richly detailed Japanese mobile RPG anime art in rich, vibrant colour. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights.'
LIGHT = 'Lighting: Layered light and shadow, clear rim lighting. Warm light plays against cool shadow, and the shadows are full of colour too.'
SETTING = S['setting'] + ' The things in the room are colourful.'
END = '\n'.join([STYLE, SETTING, LIGHT, S['constraints']]) + '\n'
FRAME = """A room in a fantasy mercenary company's fort, painted as the scenery of a 2D side-view management game; the game adds its people later. The attached picture shows the whole fort: match its finish and its building materials, and paint only this one room, filling the whole wide 16:9 picture. The view is straight on and very slightly from above, as if the front wall were taken away.

The War Room, where the company plans its quests: {tier}. A big waist-high planning table stands in the middle, toward the front, with a painted map and little carved armies on its top and open floor behind it. Around the walls are war banners, trophies, chests of maps, a war horn and a rack of spears.

The floor runs on to the bottom edge of the picture. A grown person standing on it would be a little under half the picture's height, and everything in the room is sized for them. Nobody is in the room.

"""
TIER = {1: 'a small log room, rough and homemade, a new company\'s first', 2: 'a snug timber-framed room with plastered walls, well made and well kept', 3: 'a stone chamber panelled in oak, solid and well furnished', 4: 'a grand hall of carved stone, dark wood and gilding, the finest in the land'}
for n, w in TIER.items():
    t = FRAME.format(tier=w)+END; (H/f'prompts/warroom-tier{n}-T{n}.txt').write_text(t); print(n, len(t.split()), 'words')
for r in ('mine-T1', 'pillory-T3'):
    t = (H/f'prompts/{r}.txt').read_text()
    for a, b in ((S['rendering'], STYLE), (S['setting'], SETTING), (S['lighting'], LIGHT)): assert t.count(a) == 1; t = t.replace(a, b)
    (H/f'prompts/{r}-F.txt').write_text(t)
