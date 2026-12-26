"""Haiku on a set of roofs: how samey, and one line on each.  python3 samey.py <suffix> <id> [id...]   (ids like c-5)"""
import sys, look as L; from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor as X
T = 't3'
x, ids = sys.argv[1], sys.argv[2:]
if ids[0][0] == 't' and ids[0][1:].isdigit(): T = ids.pop(0)
O = lambda i: Image.open(f'raw/pics/{T}-{i}{x}.png').convert('RGB'); C = 2 if len(ids) < 5 else 4; R = -(-len(ids)//C); W = Image.new('RGB', (C*640, R*360), (255, 0, 255)); d = ImageDraw.Draw(W)
for n, i in enumerate(ids): a = O(i); a.thumbnail((630, 330)); W.paste(a, (n%C*640+5, n//C*360+22)); d.text((n%C*640+8, n//C*360+4), f'{n+1} {i}', fill=(255, 255, 255))
J = [([W], f'{len(ids)} fort roofs on magenta. How samey, 1 (all different) to 10 (one roof repeated)? Which decorations or shapes repeat on most, with counts? Which two are most alike? Do they still look like parts of one fort? At most 80 words.')]+[([O(i)], 'One fort roof on magenta. At most 45 words: is its foot one straight level line from end to end? Any wall with a door or a room drawn below the roof slope, any snow, anything cut off at the picture edge, any fault? What is its main feature? Beauty 1-10.') for i in ids]
with X(6) as p:
    for n, r in zip(['all']+ids, p.map(lambda j: L.ask(*j), J)): print('--', n, r.strip().replace('\n', ' ')[:620])
