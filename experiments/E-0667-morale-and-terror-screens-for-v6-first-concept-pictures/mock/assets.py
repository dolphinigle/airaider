"""The mock's pictures and data -> mock/play/{art,data}.js (git-ignored). Goods and buildings from v5, faces from E-0663, the two drawings as three colour masks each (as E-0663 mock/deco.py), the tug of war cut from its white. Usage: assets.py, after items.mts"""
import base64, glob, io, json, os, shutil, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); V = '../../v5/public/img/'; M = glob.glob('../E-0663*/mock/play')[0] + '/'; ART = {}
def put(k, im, q=86): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=85, method=4); ART[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
J = json.load(open('mock/items.json')); OLD = dict(moonshine='spirits', buckles='belts-and-clasps')
G = sorted({g for k in ('needs', 'dreads') for v in J[k].values() for i in v['items'] for g in i['goods']})
for g in G: f = g.replace(' ', '-'); put('g-' + f, Image.open(f'{V}goods/{OLD.get(f, f)}.png').convert('RGBA').resize((150, 150), Image.LANCZOS))
for n, v in list(J['needs'].items()) + list(J['dreads'].items()):
    s = v['building'].lower().replace(' ', '')
    for t in (1, 3, 4): put(f'b-{n}-{t}', Image.open(f'{V}buildings/{s}-t{t}.jpg').convert('RGB').resize((170, 170), Image.LANCZOS))
for n, s in dict(torture='torturechamber', pillory='pilloryhall', watch='watchtower').items(): f = f'{V}buildings/{s}-t3.jpg'; put(f'b-{n}', Image.open(f).convert('RGB').resize((170, 170), Image.LANCZOS)) if os.path.exists(f) else print('no', f)
P = json.loads(open(M + 'people.js').read()[15:-2]) + json.loads(open(M + 'others.js').read()[15:-3])
for p in P: put('f-' + p['pid'], Image.open(f"{M}art/{p['pid']}-f.webp").convert('RGB').resize((128, 128), Image.LANCZOS))
for n in ('tavern', 'yard'): # behind the top row only (point 2544): the two rows of w-*2.png end to end, one brown ink
    a = np.asarray(Image.open(f'raw/pics/w-{n}2.png').convert('L')).astype(float); s = np.clip((232 - a) / 190, 0, 1); e = np.flatnonzero(np.diff(np.r_[0, ((s > .4).mean(1) > .004).astype(int), 0])); R = [(x, y) for x, y in zip(e[::2], e[1::2]) if y - x > 60]; assert len(R) == 2, R
    z = [Image.fromarray((s[x:y] * 255).astype('u1')).resize((round(2048 * 260 / (y - x)), 260), Image.LANCZOS) for x, y in R]; m = Image.new('L', (sum(i.width for i in z), 260)); m.paste(z[0], (0, 0)); m.paste(z[1], (z[0].width, 0)); i = Image.new('RGBA', m.size, '#5a3a1c'); i.putalpha(m); put('w-' + n, i, 70); print(n, 'rows', R, 'joined', m.size)
RA = ('common', 'uncommon', 'rare', 'epic', 'legendary') # the wood carvings for the horizontal cards (point 2545), by kind and star
for k in ('merc', 'thrall'):
    for i, r in enumerate(RA):
        for h in ('', '-half'):
            if h and i == 4: continue
            z = Image.open(f'../../docs/img/concept-art/merc/strips/{k}-{r}{h}.webp').convert('RGBA'); put(f'wb-{k}-{i + 1}{"_5" if h else ""}', z.resize((40, round(z.height * 40 / z.width)), Image.LANCZOS))
b = np.asarray(Image.open('raw/pics/band.png').convert('RGB')).astype(float); al = np.clip((250 - b.min(2)) / 60, 0, 1); ys, xs = np.nonzero(al > .5); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); c = np.where(al[..., None] > 0, (b - 255 * (1 - al[..., None])) / np.maximum(al[..., None], .02), 0).clip(0, 255); im = Image.fromarray(np.dstack([c, al * 255]).astype('u1'), 'RGBA').crop((x0, y0, x1 + 1, y1 + 1)); print('band', im.size); im.thumbnail((1500, 700), Image.LANCZOS); put('band', im, 88)
PE = [dict(id=p['pid'], st=max(x[1] for x in p['sk']), n=p['n'].split()[0], k=p.get('kind') or 'merc') for p in P]
open('mock/play/art.js', 'w').write('window.ART = ' + json.dumps(ART, indent=0) + ';\n'); open('mock/play/data.js', 'w').write('window.DATA = ' + json.dumps(dict(needs=J['needs'], dreads=J['dreads'], morale=J['morale'], terror=J['terror'], names=J['names'], people=PE), ensure_ascii=False) + ';\n')
for f in ('sans.woff2', 'spectral.woff2'): shutil.copy(M + f, 'mock/play/')
print(len(ART), 'pictures', os.path.getsize('mock/play/art.js') // 1024, 'KB')
