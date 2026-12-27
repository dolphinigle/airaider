"""prompt.py <name>: the painter's text for the whole map (round 7), from whole.py and the plan -> prompts/<name>.txt. Round 2's: round2/prompt.py."""
import json, sys
from whole import *
w = json.load(open('raw/plan/world.json')); mid = json.load(open('raw/plan/mid.json'))
KN = dict(tribes='TOP LEFT, a cold northern forest', jarldom='TOP CENTRE, snow and grey dead fields', woods='TOP RIGHT, enchanted forests', kingdom='MIDDLE LEFT, green knightly country', throne='CENTRE, high peaks and burning rock', empire='MIDDLE RIGHT, misty eastern country', horde='BOTTOM LEFT, swamp and dry grass', isles='BOTTOM CENTRE, jungle, palm beaches and islands', bazaar='BOTTOM RIGHT, canyons and desert')
own = {l['key']: l['owner'] for l in LANDS}; out = []
for k, t in KN.items():
    c = [f'{TOWN[q][0]}: {TOWN[q][1]}' for q in TOWN if own[q] == k]; m = [f'{PICK[p][0]}: {PICK[p][1]}' for p in PICK if OWN[p] == k]
    out.append(f'{t}.\n  Cities: {"; ".join(c) or "none"}.\n  Landmarks: {"; ".join(m)}.')
ground = '\n'.join(f'- {n[0].upper() + n[1:]}: {what}.' for _, n, what, _ in GROUND)
open(f'prompts/{sys.argv[1]}.txt', 'w').write(f"""RESULT
One complete fantasy world map as a colour woodcut, 16:9 landscape, 1672 x 941 pixels, filling the picture edge to edge: the world of a finished, beautiful fantasy game, rich and full of small detail, where every city and landmark is known at first glance.

FIRST PICTURE: THE PLAN
Keep its coast, islands, lands, lakes, rivers and mountain ranges in the same place, shape and size. Its flat colours say what the ground is:
{ground}
- Dark blue: open sea. Light blue: lakes and rivers. Grey shaded relief: mountains.
The relief is a terrain model of the mountains seen from above. Paint that same mountain country, following its crests, spurs and valleys: great joined massifs, a few giant mountains among many lower shoulders and ridges, every mountain of another width, height and outline, broad rock faces, dark gorges, snowfields on the crests, wooded foothills running out into the lands.
Neighbouring lands flow into each other like real country, yet each is told apart at a glance by its colour and pattern.

THE {len(TOWN)} CITIES
On the plan each is a patch of small roofs with a red name. Draw each as a whole city filling its patch: dozens of tiny houses packed close, all in that city's own colour, with one larger building in the middle.

THE {len(PICK)} LANDMARKS
On the plan each is a cream disc with its name. Draw the landmark in place of its disc, as large as the disc or a little larger: one bold simple shape seen from the side, strong black outline, few flat colours, known by its outline alone. Its own ground shows round it. The two lists, by part of the map:
""" + '\n'.join(out) + """

SECOND PICTURE: THE STYLE
From this same game. Take only how it is cut and printed: bold carved black lines of changing width, gouged hatching, flat matte inks (deep blue, forest green, ochre, brick red, cream) a little off register, warm paper showing through. Leave its layout, panels, people and words behind.

THE GROUND BETWEEN
Small in scale: carpets of tiny trees, fields, dunes, waves. Outside the cities and landmarks there are only a few tiny cottages.

NOT IN THE PICTURE
Words, letters, numbers, labels, discs, border lines, grid, compass, scroll, frame, panels.
""")
t = open(f'prompts/{sys.argv[1]}.txt').read(); print(t); print(len(t.split()), 'words')
