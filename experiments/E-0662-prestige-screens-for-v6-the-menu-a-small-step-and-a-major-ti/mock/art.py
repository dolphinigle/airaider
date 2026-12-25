"""Cuts and shrinks every picture the working screens use -> mock/play/art + mercs.js. Usage: art.py"""
import os, sys, glob, json, random, shutil
from PIL import Image, ImageOps
import numpy as np
from scipy import ndimage as nd
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(H); O = 'mock/play/art'; os.makedirs(O, exist_ok=True)
sys.path.insert(0, glob.glob('../E-0661*/mock')[0]); import sheet as S
D = '../../docs/img/concept-art/'; B = '../../v5/public/img/buildings/'
def save(im, n, w=None, q=88):
    if w and im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(f'{O}/{n}.webp', quality=q, method=4)
g = lambda n: Image.open(f'raw/pics/g-{n}.png')
f = g('frame').convert('RGBA'); a = np.asarray(f)[..., 3] > 128; ys, xs = np.nonzero(a); bx = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); f = f.crop(bx)
l, k = nd.label(np.asarray(f)[..., 3] < 128); o = nd.find_objects(l)[l[f.height // 2, f.width // 2] - 1]; hole = [o[1].start / f.width, o[0].start / f.height, o[1].stop / f.width, o[0].stop / f.height]
save(f, 'frame', 1200); c = g('cloth').convert('RGBA'); c = c.crop(c.getbbox()); w = c.width // 2; m = Image.new('RGBA', (w * 2, c.height)); m.paste(c.crop((0, 0, w, c.height)), (0, 0)); m.paste(ImageOps.mirror(c.crop((0, 0, w, c.height))), (w, 0)); m = m.crop(m.getbbox()); save(m, 'cloth', 1000)  # its lifted right corner showed the frame: the left half, mirrored
im = g('items').convert('RGBA'); w, h = im.width / 4, im.height / 2
for i, n in enumerate(('any', 'raise', 'orb', 'exalt', 'trade', 'attack', 'annul', 'men')):
    p = im.crop((int(i % 4 * w), int(i // 4 * h), int((i % 4 + 1) * w), int((i // 4 + 1) * h))); save(p.crop(p.getbbox()), 'it-' + n, 260)
for n in ('t2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10', 't20'): save(g(n).convert('RGB'), n, 1100)
save(g('gallery').convert('RGB'), 'gallery', 1920, 90); save(g('stair').convert('RGB'), 'stair', 1920, 90); save(Image.open(D + 'screens/fort-1-busy.jpg').resize((1920, 1081), Image.LANCZOS), 'fort', None, 90)
for n in ('k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8', 'k9', 'k20', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'b8a', 'b3a', 'b9a'): save(Image.open(f"raw/pics/{n.replace('k', 's')}.png").convert('RGB'), n, 1700)
for n in ('gallery', 'tower', 'hall'): save(Image.open(f'raw/pics/h-{n}.png').convert('RGB'), 'h-' + n, 1920, 90)
for n in ('melee', 'farming', 'potion'): shutil.copy(S.P + f'f-{n}.webp', f'{O}/it-{n}.webp')
for s in range(1, 6): shutil.copy(S.P + f'box-{s}2c.webp', f'{O}/box-{s}.webp')
for n in ('cage', 'cloak', 'r-bundle'):
    for s in (3, 4, 5): shutil.copy(S.A + f'{n}-{s}.webp', f'{O}/{n}-{s}.webp')
shutil.copy(S.P + 'sans.woff2', 'mock/play/sans.woff2'); shutil.copy(S.P + 'spectral.woff2', 'mock/play/spectral.woff2')
for n, p in dict(gate=D + 'hold/rooms/gate-T3.jpg', library=D + 'rooms/room-library.jpg', hall=D + 'hold/rooms/museum-T4.jpg', guild=B + 'guildhall-t2.jpg', **{x: B + x + '-t2.jpg' for x in ('farm', 'pasture', 'hunterslodge', 'workyard', 'mine', 'workshop', 'tailor', 'smithy', 'alchemylab')}).items(): save(Image.open(p).convert('RGB'), 'b-' + n, 460, 82)
# 36 mercs, two a race and gender, their celebrate picture at one scale (2 px a cm)
FX = '/mnt/work/airaider-splash/pages/fx/'; P = json.load(open(FX + 'points.json')); random.seed(11); G = {}
for s in sorted(P):
    rg, sk = s.split('--')
    if not sk.startswith('thrall'): G.setdefault(rg, []).append(s)
M = []
for rg, L in sorted(G.items()):
    seen = set()
    for s in random.sample(L, len(L)):
        t = s.split('--')[1].rsplit('-', 1)[0]
        if t in seen or P[s]['height']['source'] != 'read' or 'beast' in t or 'companion' in t: continue
        b = json.load(open(FX + f'cut/{s}.json'))['frames']['celebrate']['box']; seen.add(t)
        p = Image.open(FX + f'cut/{s}.png').convert('RGBA').crop(b); z = 2 / P[s]['px_per_cm']
        if p.width * z > 330: seen.discard(t); continue
        p = p.resize((round(p.width * z), round(p.height * z)), Image.LANCZOS); n = f'm{len(M):02d}'; save(p, n); M.append(dict(id=n, sheet=s, w=p.width, h=p.height, cm=P[s]['height']['height_cm']))
        if len(seen) == 2: break
json.dump(M, open('mock/mercs.json', 'w'), indent=0)
open('mock/play/mercs.js', 'w').write('const HOLE=' + json.dumps([round(x, 4) for x in hole]) + ',MERCS=' + json.dumps([[m['id'], m['w'], m['h']] for m in M]) + ';\n')
print(hole, len(M), [m['sheet'] for m in M])
