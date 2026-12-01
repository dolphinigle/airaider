"""E-0428 on Haiku: the composed slice scene (page screenshots) - one game, layout faults."""
import json, os, io
from haiku import haiku, jpg
from PIL import Image
T = '/home/irvan/.claude/jobs/83f622ce/tmp'; out = {}; cost = 0
Q = ('A screenshot of a 2D side-view base-building game scene (a mercenary hold), {s}. Top floor: a Dormitory and an empty timber foundation. Ground floor: a Kitchen and a Dormitory. '
     'Below ground: a Smithy and an empty dug room. Code draws the sky, grass, earth, corridor strips and roof; the rest is painted art: rooms, panorama landscape, stairs, decorations (palm, bust, candelabra, bear, trophy cup, weapon rack, banner, globe). '
     'JSON: {{"looks_like_one_game": 0-10, "odd_one_out": "which piece breaks the look, if any", "layout_faults": ["each fault: something floating, overlapping a label, cut off, misaligned with a floor, a gap"], "stairs_connect_floors": true/false, "decorations_stand_on_corridors": true/false, "season_reads": 0-10, "appeal": 0-10, "notes": "short"}}')
for n, s in (('spring-t2', 'spring, rooms at tier 2'), ('winter-t4', 'winter, rooms at tier 4'), ('autumn-t1', 'autumn, rooms at tier 1'), ('summer-t5-hidden', 'summer, tier 5, foreground (stairs, decorations) hidden'), ('chibi-t3', 'the Chibi art mode: rooms as square icons on their colour, tier 3')):
    a, c = haiku(jpg(Image.open(f'{T}/e28-{n}.png')), Q.format(s=s)); cost += c; out[n] = a; print(n, json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out-check4.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
