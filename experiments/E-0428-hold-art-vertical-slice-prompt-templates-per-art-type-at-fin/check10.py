import json, os
from haiku import haiku, jpg, grid
from PIL import Image
C = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cut')
st = [Image.open(f'{C}/corridor6-above-{k}.png').crop((0, 0, 900, Image.open(f'{C}/corridor6-above-{k}.png').height)) for k in (1, 3, 5)] + [Image.open(f'{C}/corridor6-below-{k}.png').crop((0, 0, 900, Image.open(f'{C}/corridor6-below-{k}.png').height)) for k in (2, 4)]
a, c = haiku(jpg(grid(st, ['A', 'B', 'C', 'D', 'E'], W=900, cols=1, bg=(200, 60, 200))), 'Five walkway strips for a 2D side-view game (magenta = transparent). For each, what share of the strip height is the flat top WALKING SURFACE seen from above (where feet would stand), and what share is the vertical front face? JSON: {"walk_share": [5 numbers 0-1], "front_share": [5 numbers 0-1], "top_edge_transparent_or_ragged": [5 booleans], "notes": "short"}')
print(json.dumps(a), c)
