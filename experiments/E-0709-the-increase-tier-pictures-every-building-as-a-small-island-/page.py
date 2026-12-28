#!/usr/bin/env python3
"""Cuts the islands out of the sheets and builds the page: python3 page.py OUT   (cut: raw/cut/<id>-<tier>.webp, for the game too)"""
import os, sys, glob, re, html, numpy as np; from PIL import Image; from scipy import ndimage as nd; from islands import B, G; sys.path.insert(0, G('E-0691-*')); import from_row as F
O = sys.argv[1]; os.makedirs(O, exist_ok=True); os.makedirs('raw/cut', exist_ok=True)
def islands(k, f, cols, want, out):   # as the Jobs screen's (E-0687 mock/assets.py), for any number of columns; two rows
    a = np.asarray(Image.open(f).convert('RGB')).astype(float); H, W = a.shape[:2]; bg = np.median(np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3)]), 0); near = np.abs(a-bg).max(2) < 30; ink = ~near
    cut = lambda v, n: [0]+[int(len(v)*i/n)-60+int(np.argmin(nd.uniform_filter1d(v.astype(float), 9)[int(len(v)*i/n)-60:int(len(v)*i/n)+60])) for i in range(1, n)]+[len(v)]; ys = cut(ink.sum(1), 2)
    for r in (0, 1):
        xs = cut(ink[ys[r]:ys[r+1]].sum(0), cols)
        for c in range(cols):
            t = r*cols+c+1
            if t not in want: continue
            b = a[ys[r]:ys[r+1], xs[c]:xs[c+1]]; n = near[ys[r]:ys[r+1], xs[c]:xs[c+1]]; L, _ = nd.label(n); edge = set(np.unique(np.concatenate([L[0], L[-1], L[:, 0], L[:, -1]])))-{0}; m = ~np.isin(L, list(edge)); q, z = nd.label(m)
            if 'gate' in k: g = nd.sum(n, L, range(L.max()+1)); big = [i for i in range(1, L.max()+1) if g[i] > 4000 and i not in edge]; m &= ~np.isin(L, big); q, z = nd.label(m); print('  see-through gateway', k, t, [int(g[i]) for i in big])
            if z > 1: s = nd.sum(m, q, range(1, z+1)); m = np.isin(q, [i+1 for i, v in enumerate(s) if v > .02*max(s)])
            if 'gate' not in k: m = nd.binary_fill_holes(m)   # no pinholes; only a gateway is see-through
            al = np.clip(nd.gaussian_filter(m.astype(float), .8)*1.6-.5, 0, 1); im = Image.fromarray(np.dstack([b, al*255]).astype('uint8'), 'RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255*(v > 40)).getbbox()); im.save(f'{out}/{k}-{t}.webp', quality=92, alpha_quality=100, method=5); print(k, t, im.size)
S5, S8 = G('E-0675-*')+'/raw/pics/', G('E-0678-*')+'/raw/pics/'
0 and islands('smithy', S5+'tu-smithy-1.png', 3, (1, 2, 3), O); 0 and islands('smithy', S5+'tu-smithy-2.png', 3, (4,), O); 0 and islands('tavern', S8+'tu-tavern.png', 3, (1, 2, 3, 4), O)
for k in (): islands(k, f'raw/pics/tu-{k}.png', 2, (1, 2, 3, 4), 'raw/cut'); [Image.open(f'raw/cut/{k}-{t}.webp').save(f'{O}/{k}-{t}.webp', quality=92, alpha_quality=100) for t in (1, 2, 3, 4)]
import rooms_box as RB
SEEN = dict.fromkeys(b for b, t in F.W.rows(False)); Q = [l.strip() for l in open('raw/queue.txt') if l.strip()]; key = lambda b: 'room-'+RB.slug(b); GOOD = [b for b in SEEN if key(b) not in Q]; have = lambda k: os.path.exists(f'raw/pics/{k}.png')
OPT = {k: (next(b for b in SEEN if key(b) == k), 'new') for k in Q if have(k)}; OPT.update({key(b): (b, 'even now' if b == 'Captive Market' else 'good') for b in sorted(GOOD, key=lambda b: b != 'Captive Market') if have(key(b))})   # round 8: every building
KEEP = {'room-inn': (1,), 'room-work-yard': (1, 2, 3), 'room-broker-s-hall': (3,), 'room-scriptorium': (1, 2, 3), 'room-gate': (1, 3, 4)}   # tiers kept from the sheet before (raw/pics/old/<k>-1.png)
def one(k):   # cut only what is new
    f = f'raw/pics/{k}.png'
    if all(os.path.exists(f'{O}/{k}-{t}.webp') and os.path.getmtime(f'{O}/{k}-{t}.webp') > os.path.getmtime(f) for t in (1, 2, 3, 4)): return
    islands(k, f, 2, tuple(t for t in (1, 2, 3, 4) if t not in KEEP.get(k, ())), O); k in KEEP and islands(k, f'raw/pics/old/{k}-1.png', 2, KEEP[k], O)
from multiprocessing import Pool
with Pool(3) as pool: pool.map(one, list(OPT), 1)
P = O+'/pub'; os.makedirs(P, exist_ok=True)
def strip(k):   # the page loads one file a building, its four tiers side by side
    c = Image.new('RGBA', (2560, 640))
    for t in (1, 2, 3, 4): i = Image.open(f'{O}/{k}-{t}.webp').convert('RGBA'); i.thumbnail((640, 640), Image.LANCZOS); c.paste(i, ((t-1)*640+(640-i.width)//2, 640-i.height))
    c.save(f'{P}/{k[5:]}.webp', quality=88, alpha_quality=95)
with Pool(3) as pool: pool.map(strip, list(OPT), 1)
C = ['#6e6152', '#475c2c', '#315a7f', '#754068']; N = ['I', 'II', 'III', 'IV']; nm = lambda b, t: html.escape(F.row(b, t, False)['name'])
def row(k, b, note, new=''): return f'<section class="{new}"><h2>{b} <span>{note}</span></h2><div class="r">'+''.join(f'<figure><img src="{k[5:]}.webp" style="object-position:{(t-1)*100/3:.3f}% 0" loading="lazy" alt="{nm(b, t)}"><figcaption><i style="background:{C[t-1]}">{N[t-1]}</i>{nm(b, t)}</figcaption></figure>' for t in (1, 2, 3, 4))+'</div></section>'
new = [(k, v[0]) for k, v in B.items()]; opt = [(k, q, *v) for q, (k, v) in zip(range(99), OPT.items())]; font = G('E-0687-*/mock/play/mw.woff2'); open(P+'/mw.woff2', 'wb').write(open(font, 'rb').read())
NEW = [l.strip() for l in open('raw/queue9.txt') if l.strip()]; opt.sort(key=lambda o: o[0] not in NEW); opt = [(k, q, n, 'new: with restraints' if k in NEW else 'good') for k, q, n, d in opt]
RM = G('E-0691-*'); rows9 = ''   # the rooms drawn again with the icons (E-0691 round 57): both on one page
for b in ('Training Pit', 'Thrall Mess', 'Discipline Yard', "Broker's Hall", 'Captive Yard'):
    f = ''
    for l in [x.strip() for x in open(RM+'/raw/r57.names') if x.strip().startswith(b+' ')]:
        t, u = int(l[len(b)+1]), l.endswith('below'); r = F.row(b, t, u); sl = F.slug(b, t, u); Image.open(f'{RM}/raw/shots/{sl}-demo.webp').convert('RGB').resize((1330, 665), Image.LANCZOS).save(f'{P}/rm-{sl}.webp', quality=86)
        f += f'<!--{t*2+u}--><figure><img src="rm-{sl}.webp" loading="lazy" alt="{html.escape(r["name"])}"><figcaption><i style="background:{C[t-1]}">{N[t-1]}</i>{html.escape(r["name"])}{", below ground" if u else ""}</figcaption></figure>'
    rows9 += f'<section><h2>{b} <span>rooms</span></h2><div class="rm">'+''.join(sorted(re.findall(r'<!--.*?</figure>', f)))+'</div></section>'
open(P+'/index.html', 'w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Increase-tier pictures</title><style>
@font-face{{font-family:Mw;src:url(mw.woff2);font-weight:300 900}}*{{box-sizing:border-box;margin:0}}body{{background:#f3e7cb;color:#2f2015;font:17px/1.45 Mw,Georgia,serif;padding:28px max(16px,calc(50vw - 760px)) 60px}}h1{{font-size:34px;line-height:1.2}}p{{max-width:70ch;margin-top:8px}}h2{{font-size:26px;border-top:2px solid #8a6a3c;padding-top:14px;margin-top:28px}}h2 span{{font-size:17px;font-weight:400}}
.r{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;margin-top:10px}}figure{{display:grid;justify-items:center;align-content:end;gap:8px}}figure img{{width:100%;max-width:352px;height:auto;aspect-ratio:1;object-fit:cover}}figcaption{{font-weight:700;text-align:center;line-height:1.25}}i{{font-style:normal;color:#fff;font-size:15px;padding:2px 9px;margin-right:8px;border-radius:3px}}.s{{display:flex;flex-wrap:wrap;gap:14px;margin-top:12px;align-items:end}}.s img{{width:150px;height:150px;object-fit:cover}}@media(max-width:700px){{.r{{grid-template-columns:repeat(2,minmax(0,1fr))}}.s img{{width:calc(50% - 7px);height:auto}}}}
.rm{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 18px;margin-top:10px}}.rm img{{width:100%!important;max-width:none!important;aspect-ratio:2!important}}@media(max-width:700px){{.rm{{grid-template-columns:1fr}}}}</style></head><body><h1>Increase-tier pictures</h1><p>First the rooms with their restraints, then the three icons that go with them, then all the others you found good.</p>{rows9}
{''.join(row(k, n, d).replace('</div></section>', '</div><div class="s">'+''.join(f'<img src="{k[5:]}.webp" style="object-position:{(t-1)*100/3:.3f}% 0" loading="lazy" alt="">' for t in (1, 2, 3, 4))+'</div></section>') for k, q, n, d in opt)}</body></html>''')
print(sum(os.path.getsize(f'{P}/{f}') for f in os.listdir(P))//1024, 'KB')
