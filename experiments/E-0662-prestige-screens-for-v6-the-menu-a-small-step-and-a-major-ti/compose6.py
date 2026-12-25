"""Round 4 (the designer: "it should be a CROSS SECTIOn not a castle thats cut weirdly"): each tier's fort as a true section. The rooms are drawn in as a plan by code (raw/refs/sec-N.png), the accepted fort of E-0659 gives the look. Writes prompts/s*.txt, jobs6.txt"""
import os
from PIL import Image, ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__))); F = '../E-0659-six-tiers-how-the-fort-and-a-room-look-from-tier-1-to-tier-6/raw/pics/final/'
W, H = 2048, 1072
# tier: accepted fort, bay width, ground line y, floors above from the ground up as (first column, last column), cellars from the top down, the gate's column, season
S = {
 1: ('T1u', 210, 760, [(0, 1)], [], 0, 'Early spring in the morning, patches of snow on the grass, a little mist; three tents and a campfire on the grass beside the fort.'),
 2: ('T1u', 210, 740, [(-1, 2)], [], 0, 'Spring, bright morning, the first flowers.'),
 3: ('T1u', 200, 700, [(-2, 3), (0, 1)], [(0, 1)], 0, 'Early summer, bright noon.'),
 4: ('T1u', 190, 700, [(-3, 4), (-1, 2)], [(-1, 1)], 0, 'Late summer, golden evening.'),
 5: ('T2w', 180, 680, [(-3, 4), (-2, 3)], [(-1, 2)], 0, 'Autumn, red and gold trees.'),
 6: ('T2w', 170, 660, [(-4, 4), (-3, 3), (-1, 0)], [(-2, 2)], 0, 'Deep winter at dusk, snow on every roof and on the land, warm light in every room.'),
 7: ('T2w', 165, 650, [(-4, 5), (-3, 4), (-2, 1)], [(-2, 3), (-1, 1)], 0, 'Spring, blossom, a rainbow after rain.'),
 8: ('T3x', 156, 660, [(-5, 5), (-4, 4), (-3, 2), (-3, -2)], [(-3, 3), (-2, 1)], 0, 'High autumn, low golden sun.'),
 9: ('T3x', 150, 670, [(-5, 6), (-5, 5), (-3, 3), (-2, 0)], [(-4, 4), (-2, 2)], 0, 'A clear winter night with snow and stars, every room lit warm.'),
 20: ('T6u', 138, 690, [(-6, 6), (-6, 6), (-5, 5), (-3, 3), (-1, 1)], [(-5, 5), (-4, 4), (-2, 2)], 0, 'A splendid summer sunrise with high clouds.')}
def plan(n, bw, gy, up, down, gate):
    im = Image.new('RGB', (W, H), (176, 206, 232)); d = ImageDraw.Draw(im); d.rectangle([0, gy, W, H], fill=(86, 58, 40)); d.rectangle([0, gy, W, gy + 12], fill=(96, 140, 66))
    bh = round(bw * .56); fl = max(14, bw // 11); wl = max(14, bw // 10); cx = W // 2 - bw // 2 - (up[0][0] + up[0][1]) * bw // 2; X = lambda c: cx + c * bw; mass = (128, 112, 96); room = (214, 204, 186)
    top = {}
    for f, (a, b) in enumerate(up):
        y1 = gy - f * (bh + fl); d.rectangle([X(a) - wl, y1 - bh - fl, X(b + 1) + wl, y1], fill=mass)
        for c in range(a, b + 1): d.rectangle([X(c) + wl // 2, y1 - fl // 2 - bh, X(c + 1) - wl // 2, y1 - fl // 2], fill=room if (f or c != gate) else (150, 132, 108)); top[c] = y1 - bh - fl
    c = min(top)  # roofs: one gable over each run of equal height
    while c in top:
        e = c
        while top.get(e + 1) == top[c]: e += 1
        x0, x1 = X(c) - wl * 2, X(e + 1) + wl * 2; rh = min(bh * .95, (x1 - x0) * .3); in0 = top.get(c - 1, 9999) < top[c]; in1 = top.get(e + 1, 9999) < top[c]
        ap = (x0 if in0 else (x1 if in1 else (x0 + x1) / 2), top[c] - rh); d.polygon([(x0, top[c]), ap, (x1, top[c])], fill=(104, 66, 52)); m = ((x0 + x1 + ap[0]) / 3, top[c] - rh / 3); q = .62; d.polygon([(m[0] + (x - m[0]) * q, m[1] + (y - m[1]) * q) for x, y in ((x0, top[c]), ap, (x1, top[c]))], fill=(168, 140, 112)); c = e + 1
    for f, (a, b) in enumerate(down):
        y0 = gy + 22 + f * (bh + fl + 14)
        for c in range(a, b + 1): d.rectangle([X(c) + wl, y0, X(c + 1) - wl, y0 + bh], fill=room)
    im.save(f'raw/refs/sec-{n}.png')
A = '''Paint over the first attached picture. It is the exact plan of a mercenary company's fort in a fantasy management game, in vertical cross-section: pale boxes are rooms, the brown-grey bands between them are the cut floors and walls, dark red triangles are the thin cut roofs with an open attic in each, blue is sky, green the grass line, brown the solid earth. Keep every room, wall, floor and roof exactly where the plan has it, at that size, with that number of rooms: %s. A solid, thick wall from floor to ceiling stands between every room and the next; no two rooms run together.

It is a true cross-section, as in an architect's section drawing or a cutaway book: one straight vertical cut runs through the whole building and through the ground, and everything before the cut is gone. We look level and straight at the cut. Every room is one plain rectangular box, open to us over its whole width and height, with its floor, its back wall, its ceiling beams and its furniture along the back wall. The cut floors and walls are thin, straight, solid bands that run through the building without a break, floor over floor, wall standing on wall, so that everything is carried by what is below it. The roofs are cut too, so that we look straight into every attic, with its rafters, stored bundles and dim light; no gable wall closes it. Below the grass the earth is cut by the same straight line: solid soil with stones and roots, and the cellar rooms are boxes dug into it. No outer front, no arches or battlements before the rooms, no tower standing in front, no holes with ragged edges, nothing seen from an angle.

The second attached picture is the same fort close up: take from it the materials of the walls, floors and roofs, the furnishing of its rooms and the way its people look. '''
R = '''The box in the ground floor's middle that is a little darker is the Gate: an open passage with a heavy door and the road. The other rooms are the company's: %s; each is told by its furniture at a glance, no two neighbours alike. %s small people, grown men and women with solid adult bodies, stand on the floors and work; a few walk on the grass before the fort. '''
E = '''Around it a believable landscape: %s A great old oak at the far left, a stream at the far right, dark forest hills behind.

Painted as richly detailed Japanese mobile RPG anime art, with natural proportions, believable weight and materials, and one light for the whole picture: daylight from the sky, lamplight inside the rooms. No words, no letters, no numbers, no signs, no frame. Flags are plain. No cross shapes.

Background: opaque, painted to every edge.'''
ROOMS = ['a dormitory with bunks', 'a kitchen with a hearth', 'a smithy with a forge', 'a storeroom with sacks and crates', 'a mess hall with long tables', 'a workshop with a bench', 'an infirmary with beds', 'a tailor with cloth and a loom', 'a library with bookshelves', 'an alchemy lab with coloured bottles', 'a training room with dummies', 'a tavern with barrels', 'a bathhouse with a pool', 'a trophy hall', 'a laundry with lines of washing']
CELL = {0: '', 1: 'In the earth: a food cellar with shelves and barrels, and a prison with iron bars. ', 2: 'In the earth: a food cellar, a prison with iron bars, a mine face with ore, a wine cellar, a brewery with vats. '}
for n, (r, bw, gy, up, down, gate, sea) in S.items():
    plan(n, bw, gy, up, down, gate); NUM = 'no one two three four five six seven eight nine ten eleven twelve thirteen'.split(); FL = ['on the ground floor', 'on the floor above it', 'on the third floor', 'on the fourth floor', 'on the fifth floor']; cnt = ', '.join([f'{NUM[b - a + 1 - (not i)]} rooms {FL[i]}' + (' beside the Gate' if not i else '') for i, (a, b) in enumerate(up)] + [f'{NUM[b - a + 1]} cellar rooms in the {w} row under the ground' for (a, b), w in zip(down, ('first', 'second', 'third'))]).replace('one rooms', 'one room'); k = sum(b - a + 1 for a, b in up) - 1; tot = k + sum(b - a + 1 for a, b in down)
    open(f'prompts/s{n}.txt', 'w').write(A % cnt + R % (', '.join(ROOMS[:min(k, 15)]), {1: 'Three', 2: 'Five'}.get(n, 'About ' + str(tot))) + CELL[min(2, len(down))] + E % sea)
    p = f'raw/refs/look-{r}.jpg'
    if not os.path.exists(p): i = Image.open(F + f'fort-{r}.png').convert('RGB'); i.resize((1536, i.height * 1536 // i.width), Image.LANCZOS).save(p, quality=92)
open('jobs6.txt', 'w').write('\n'.join(f's{n} raw/refs/sec-{n}.png raw/refs/look-{v[0]}.jpg' for n, v in S.items()) + '\n')
