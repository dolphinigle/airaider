"""E-0428 on Haiku: the scene after the placement fixes, and the page's top half for readability."""
import json, os
from haiku import haiku, jpg
from PIL import Image
T = '/home/irvan/.claude/jobs/83f622ce/tmp'; out = {}; cost = 0
Q = 'A screenshot of a 2D side-view base-building game scene ({s}). JSON: {{"layout_faults": ["each: floating, overlapping a label, cut off, standing on bare earth outside the rooms"], "looks_like_one_game": 0-10, "notes": "short"}}'
for n, s in (('spring-t2', 'spring, painted rooms, decorations stand on the corridor strips in front of rooms or on the grass outside'), ('chibi-t3', 'chibi mode: rooms as square icons, stairs faded')):
    a, c = haiku(jpg(Image.open(f'{T}/e28-{n}.png')), Q.format(s=s)); cost += c; out[n] = a; print(n, json.dumps(a))
im = Image.open(f'{T}/e28-page.png'); W = im.width
for k, (y0, y1) in enumerate(((0, 2200), (2200, 4400), (4400, min(im.height, 6600)))):
    if y0 >= im.height: break
    cr = im.crop((0, y0, W, min(y1, im.height))); cr = cr.resize((900, round(cr.height * 900 / W)))
    a, c = haiku(jpg(cr), 'A part of a web page that shows game art samples with captions and score chips. JSON: {"readable": 0-10, "faults": ["clipped or overlapping text, broken images, unreadable contrast, empty boxes"], "notes": "short"}'); cost += c; out[f'page{k}'] = a; print('page', k, json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out-check5.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
