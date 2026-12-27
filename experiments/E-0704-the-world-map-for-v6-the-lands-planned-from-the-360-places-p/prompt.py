"""prompt.py <name>: the painter's text from areas.py and the finished plan -> prompts/<name>.txt"""
import json, sys
from areas import *
w = json.load(open('raw/plan/world.json'))
def where(x, y): return ('top ' if y < 30 else 'middle ' if y < 60 else 'bottom ') + ('left' if x < 53 else 'centre' if x < 107 else 'right')
CITY = dict(tribes='LODGE VILLAGE', jarldom='NORDIC TOWN', woods='TREE CITY', kingdom='CASTLE CITY', throne='LAVA FORTRESS', empire='JAPANESE CASTLE CITY', horde='WAR CAMP', isles='HARBOUR CITY', bazaar='OASIS CITY')
rows = {}
for p, (t, d) in MARKS.items(): rows.setdefault(where(*w['spots'][str(p)]), []).append(f'{t}: {d}')
marks = '\n'.join(f'- {k}: ' + '; '.join(rows[k]) + '.' for k in sorted(rows, key=lambda k: (['top', 'middle', 'bottom'].index(k.split()[0]), ['left', 'centre', 'right'].index(k.split()[1]))))
cities = '; '.join(f'{CITY[k]}: {h[4].split(": ")[-1]}' for k, h in HOMES.items())
open(f'prompts/{sys.argv[1]}.txt', 'w').write(f"""Draw one complete fantasy world map as a colour woodcut, 16:9 landscape, 1672 x 941 pixels, filling the picture edge to edge. It is the world of a finished, beautiful fantasy game: an illustrated map whose {len(MARKS)} famous landmarks are each known at first glance.

THE LANDMARKS ARE THE POINT OF THIS MAP. On the plan each has a cream disc with its name in it. Draw each landmark in place of its disc, as LARGE as its disc or a little larger, as one bold, simple shape seen from the side like a chess piece standing on the map: a strong black outline, a few flat colours, clear against quiet ground. A person who sees only its outline must know what it is. Never swap one for a plain castle, tower or village. All {len(MARKS)} of them:
{marks}

THE NINE CITIES are the red circles, each a little larger than a landmark: {cities}.

FIRST PICTURE: the plan. Keep its coast, its lands, lakes, rivers and islands in the same place, shape and size. Its colours mean:
- white: snow and ice. Slate green-blue: snowy pine forest. Grey: high rocky mountains. Brown: rolling green-brown hills. Pale yellow-green: farmland and open plains. Green: deep forest. Light green: river meadows.
- Dark red: black volcanic rock and lava. Orange: sand desert. Dark yellow: dry savanna grass. Olive: swamp. Very dark green: jungle. Pale sand: beaches and sea cliffs. Dark blue: open sea. Light blue: lakes and rivers.

SECOND PICTURE: the style, from this same game. Take from it only how the map is cut and printed: bold carved black lines of changing width, hatching cut with a gouge, a few flat matte inks (deep blue, forest green, ochre, brick red, cream) a little off register, warm paper showing through. No smooth painting, no gradients, no glow, no photo. Do not copy its layout, its panels, its people or its words.

THE GROUND between the landmarks is quiet and small in scale: forests are carpets of tiny trees, mountains rows of small peaks, fields, dunes and grass only a few strokes. No other buildings, no extra towns, ruins, castles or towers. The lands are told apart at a glance by their colour and pattern.

The finished map has NO words, letters, numbers, labels, discs, circles, border lines, grid, compass, scroll, frame or panels: only the land, the sea, the nine cities and the {len(MARKS)} landmarks.
""")
print(marks)
