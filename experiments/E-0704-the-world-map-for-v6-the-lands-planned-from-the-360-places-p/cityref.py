"""cityref.py: every city close up, for reading its ground off the painting: raw/look-r/ct/<city>.png clean, <city>-now.png with today's grounds and names, <city>.txt its places, view.json where the crops lie"""
import json, glob, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
M = json.load(open('raw/plan/map.json')); L = json.load(open(glob.glob('../E-0676*/locations.json')[0])); D = json.load(open('raw/plan/demo.json'))['p']; z = np.load('raw/plan/map.npz'); ids = z['ids']; J = Image.open('raw/pics/world-6.png').convert('RGB'); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20); V = {}
C = {k: [p for p in range(360) if M['land'].get(str(p)) == k] for k in M['city']}; C = {k: v for k, v in C.items() if v} | {'abbeycoast': [2, 243]}
for k, ps in C.items():
    b = [v for p in ps for v in [M['box'].get(str(p)) or [*M['spots'][str(p)], *M['spots'][str(p)]]]] + ([M['city'][k]] if k in M['city'] else []) + [M['city']['canal']] * (k == 'imperial'); x0, y0, x1, y1 = min(q[0] for q in b) - 2.5, min(q[1] for q in b) - 2.5, max(q[2] for q in b) + 2.5, max(q[3] for q in b) + 2.5
    if k == 'abbeycoast': x0, y0, x1, y1 = 0, 46, 20, 62
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(160, x1), min(90, y1); s = min(1600 / (x1 - x0), 1300 / (y1 - y0)); V[k] = [x0, y0, s]; n = (int((x1 - x0) * s), int((y1 - y0) * s)); c = J.crop((int(x0 * 25), int(y0 * 25), int(x1 * 25), int(y1 * 25))).resize(n, 3); c.save(f'raw/look-r/ct/{k}.png')
    u = np.array(Image.fromarray(ids[int(y0 * 10):int(y1 * 10), int(x0 * 10):int(x1 * 10)].astype('int32')).resize(n, 0)); a = np.array(c); a[nd.maximum_filter(u, 4) != nd.minimum_filter(u, 4)] = (255, 255, 0); c = Image.fromarray(a); d = ImageDraw.Draw(c)
    for i in range(360):
        x, y = M['spots'][str(i)]
        if x0 < x < x1 and y0 < y < y1: d.text(((x - x0) * s, (y - y0) * s), D[i]['s'], fill='white' if i in ps else 'orange', font=F, stroke_width=3, stroke_fill='black', anchor='mm')
    c.save(f'raw/look-r/ct/{k}-now.png'); open(f'raw/look-r/ct/{k}.txt', 'w').write('\n'.join(f"{p} | {L[p]['name']} | {'LANDMARK, painted near pixel' if str(p) in M['box'] else 'ORDINARY, today near pixel'} {(M['spots'][str(p)][0] - x0) * s:.0f},{(M['spots'][str(p)][1] - y0) * s:.0f} | {D[p]['d']}" for p in ps) + '\n'); print(k, n, round(s), len(ps))
json.dump(V, open('raw/look-r/ct/view.json', 'w'))
