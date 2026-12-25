"""One room's checks at once: a dot at each person's feet read close up (twice), what stands right behind and beside them, the room as a whole."""
import sys; from concurrent.futures import ThreadPoolExecutor; from PIL import Image, ImageDraw
from ask import ask; import place_five as F, demo as DM; r = sys.argv[1]; D = F.X + '/raw/mercs/'; im = Image.open(f'{D}{r}-empty.png').convert('RGB'); J = {}
for i, (u, n, x, (h, y)) in enumerate([(k, f, x, (h, y)) for k, f, x, h, y, _ in (DM.people(r) if r in DM.IDS and r not in F.CAST else F.people(r, True))] if r in F.CAST or r in DM.IDS else F.MOVED.get(r, F.FIVE[r])):
    X, Y = x*25.6, y*14.4; a, b = max(0, X-450), Y-780; c = im.crop((int(a), int(b), int(a)+900, min(1440, int(b)+980))); d = ImageDraw.Draw(c); d.ellipse([X-a-14, Y-b-14, X-a+14, Y-b+14], fill=(255, 0, 255), outline=(255, 255, 255), width=3)
    q = "A magenta dot marks a point in this piece of a game room. What exactly is under the dot: open floor or rug, a step or platform, or some thing (which)? What are the nearest things behind it (just above it in the picture) and at its sides, and how far away: touching, close, or far? Two short sentences."
    for t in 'ab': J[f'{i} {u} x{x} {t}'] = ([c], q)
J['put'] = ([Image.open(f'{D}{r}-put.png')], "Five of our game's people stand in this room. For each, left to right: what do they stand on, does it look right there, do they fit the furniture beside them in size? Is anybody standing on or inside a piece of furniture? Short.")
with ThreadPoolExecutor(6) as ex:
    for k, a in zip(J, ex.map(lambda v: ask(v[0], v[1]), J.values())): print('==', k, '\n' + a)
