"""Cuts the sheets into icons (raw/cut/ID-n.webp) and builds the page's folder: python3 page.py OUT"""
import json, os, sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.abspath(__file__))); out = sys.argv[1]; os.makedirs(out + '/i', exist_ok=True)
SH = dict([('ic-a', (4, 4)), ('ic-b', (4, 4)), ('ic-c', (4, 4)), ('bld', (3, 4)), ('tile', (3, 3)), ('t4-farm', (2, 2)), ('t4-smithy1', (2, 2)), ('t4-smithy2', (2, 2))] + [(f'c4-{k}', (2, 2)) for k in ('farm1', 'farm2', 'smithy1', 'smithy2', 'smithy3')] + [(k, (2, 2)) for k in ['w-bld', 'w-bld-s', 'w-mix', 's-obj', 's-fix', 'k-tiles'] + [f'k-{i}' for i in range(8)] + [f'f-{i}' for i in range(4)] + [f'p-{i}' for i in range(7)] + [f'q-{i:02}' for i in range(31)] + [f'u-{i}' for i in 'pre gat2 wrk mor cap qst'.split()] + ['r-rog', 'r-elf', 'r-sol', 'r-dis', 'r-ctl', 'r-cag', 'r-qst']])
for k, (R, C) in SH.items():
    if all(os.path.exists(f'{out}/i/{k}-{c}.webp') and os.path.getmtime(f'{out}/i/{k}-{c}.webp') > os.path.getmtime(f'raw/pics/{k}.png') for c in range(R * C)): continue  # cut already
    im = Image.open(f'raw/pics/{k}.png').convert('RGBA'); a = np.array(im)[..., 3]; W, H = im.size
    lab, n = nd.label(nd.binary_dilation(a > 40, iterations=6)); cell = np.zeros(n + 1, int) - 1; size = nd.sum(a > 40, lab, range(n + 1))
    for j, (y, x) in enumerate(nd.center_of_mass(a > 40, lab, range(1, n + 1)), 1):
        if size[j] > 300: cell[j] = min(R - 1, int(y * R / H)) * C + min(C - 1, int(x * C / W))
    m = cell[lab]; big = [(size[1:][cell[1:] == c]).max(initial=0) for c in range(R * C)]
    print(k, im.size, 'clear', round(float((a < 5).mean()), 2), 'half', round(float(((a > 20) & (a < 235)).mean()), 3), 'edge', int((np.r_[a[0], a[-1], a[:, 0], a[:, -1]] > 40).sum()), 'pieces', n, 'largest merged?', max(big) > 1.8 * np.median(big))
    for c in range(R * C):
        ys, xs = np.where((m == c) & (a > 40))
        if not len(ys): print('  EMPTY', c); continue
        px = np.array(im); px[m != c] = 0; b = Image.fromarray(px).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); s = int(max(b.size) * 1.08); q = Image.new('RGBA', (s, s)); q.paste(b, ((s - b.width) // 2, (s - b.height) // 2)); q = q.resize((384, 384), Image.LANCZOS); q.save(f'{out}/i/{k}-{c}.webp', quality=92)
        if k[:2] in ('ic', 'w-', 's-', 'k-', 'f-', 'p-', 'q-', 'u-', 'r-') and k not in ('k-tiles', 'q-28', 'q-29', 'q-30') or k == 'bld':  # the same with a thin rim of paper, for dark panels
            al = q.split()[3].point(lambda v: 255 if v > 90 else 0).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(1.5)); r = Image.new('RGBA', q.size, (243, 233, 211, 0)); r.putalpha(al); r.alpha_composite(q); r.save(f'{out}/i/{k}-{c}-r.webp', quality=92)
# the inside of each tile without its torn edge, to fill a square of the building menu (menu.cjs)
import glob
for f in glob.glob(out + '/i/tile-*.webp') + glob.glob(out + '/i/t4-*.webp') + glob.glob(out + '/i/c4-*.webp'):
    q = Image.open(f).convert('RGBA'); q = q.crop(q.getbbox()); m = round(min(q.size) * .05); q.crop((m, m, q.width - m, q.height - m)).convert('RGB').resize((320, 320), Image.LANCZOS).save(f.replace('/i/', '/i/c-'), quality=90)
# one file: the pictures go into the page as data
import base64, io
P = {}
def enc(f): q = Image.open(f'{out}/i/{f}'); q = q.resize((128, 128) if '-r.' in f else (256, 256), Image.LANCZOS); b = io.BytesIO(); q.save(b, 'webp', quality=90); return 'i/' + f, 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(3) as ex: P.update(ex.map(enc, sorted(f for f in os.listdir(out + '/i') if f[:2] != 'c-')))
# the accepted papers and woodcuts (E-0669), for the tab On the papers
E9 = [d for d in os.listdir('..') if d.startswith('E-0669')][0]; R9 = f'../{E9}/raw/pics/'
def put(k, q, ql=85): b = io.BytesIO(); q.save(b, 'webp', quality=ql); P[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
sh = Image.open(R9 + 'dr-sheets.png')
for k, x, y, w, h, t in [('p0', 21, 90, 639, 449, 1), ('p1', 696, 89, 649, 452, 1), ('p2', 1381, 88, 644, 452, 1), ('p3', 1379, 616, 645, 447, 0), ('p4', 23, 614, 637, 453, 0)]:
    q = sh.crop((x - 4, y - 4, x + w + 4, y + h + 4)); put(k, q.rotate(90, expand=True) if t else q)
for k, f in dict(w0='gold', w1='skill', w3='strip').items():
    g = Image.open(R9 + f'dr-w-{f}.png').convert('L').resize((1365, 768), Image.LANCZOS); q = Image.new('RGBA', g.size, (92, 58, 24, 255)); q.putalpha(g.point(lambda v: 255 - v)); put(k, q, 70)
os.system(f'python3 -W ignore concept.py {out}')
for b, n in (('farm', '1-farm'), ('smithy', '3-smithy')):  # the accepted screens, their tiles three ways (concept.py)
    P[f'm/{b}-paint'] = 'data:image/jpeg;base64,' + base64.b64encode(__import__('pathlib').Path(f'raw/before/building-{n}.jpg').read_bytes()).decode()
    put(f'm/{b}-sq', Image.open(f'raw/look/sq-{b}.png'), 95)  # square.py
g = Image.open('../../docs/img/concept-art/hold/tiers/fort-T3.jpg').convert('RGB'); put('bg', g.resize((1280, 1280 * g.height // g.width)), 60)
import count, prompts, table
QF = [[g, [[n, table.T[g][n], f'{i}-{c}'] for c, n in enumerate(N)]] for i, g, N in prompts.Q4]
for c, (g, n) in enumerate(prompts.RE):  # redrawn: in place of the first drawing, or beside it
    L = next(x[1] for x in QF if x[0] == g); k = [x[0] for x in L].index(n) if n in [x[0] for x in L] else None; assert k is not None, n; L[k][1:] = [table.T[g][n], f'r-elf-{c}']
for x in QF: x[1] = [y for y in x[1] if y[0] not in ('Roguery', 'Soldier', 'Discipline', 'Control', 'Captive buildings', 'Quest buildings')]  # refused, new ideas on top
QF.insert(0, ['Roguery with brewing in it: pick one', [[f'{chr(65 + c)}', w, f'r-rog-{c}'] for c, w in enumerate(prompts.ROG)]])
QF.insert(1, ['Soldier without the drum: pick one', [[f'{chr(65 + c)}', w, f'r-sol-{c}'] for c, w in enumerate(prompts.SOL)]])
QF.insert(2, ['Discipline in iron: pick one', [[f'{chr(65 + c)}', w, f'r-dis-{c}'] for c, w in enumerate(prompts.DIS)]])
QF.insert(3, ['Control as chains: pick one', [[f'{chr(65 + c)}', w, f'r-ctl-{c}'] for c, w in enumerate(prompts.CTL)]])
QF.insert(4, ['Captive buildings as a cage: pick one', [[f'{chr(65 + c)}', w, f'r-cag-{c}'] for c, w in enumerate(prompts.CAG)]])
QF.insert(5, ['Quest buildings as a notice board: A or B, with two neighbours', [[n, w, f'r-qst-{c}'] for c, (n, w) in enumerate(prompts.QST)]])
SM = [[g, n, f'k-{i % 8}-{i // 8}'] for i, (g, n, _) in enumerate(prompts.SAMPLES) if g in {x['name'] for x in count.G} and g not in ('Prizes and items', 'Factions')] + [['Prizes and items', 'Healing Potion', 'ic-b-10'], ['Buildings', 'Smithy', 's-obj-0']]
SM.sort(key=lambda x: [g['name'] for g in count.G].index(x[0])); PAIR = 'Brave Craven Calm Wrathful Humble Proud Patient Reckless Gregarious Quiet Kind Cruel Stubborn Fickle Zealous Cynical Chaste Lustful Honest Deceitful Temperate Greedy Diligent Lazy Depressive Pessimist Optimist Sanguine'.split()
CN = sorted([[n, a, f'p-{i % 7}-{i // 7}'] for i, (n, a) in enumerate(prompts.CON)], key=lambda c: PAIR.index(c[0])); assert len(CN) == 28
FM = [[n, {'jarldom': 'f-3-0', 'empire': 'f-3-1', 'throne': 'f-3-2'}.get(k, f'f-{i // 4}-{i % 4}'), 'seal/' + k] for i, (n, k, _) in enumerate(prompts.FAC)]
for _, k, _ in prompts.FAC: put('seal/' + k, Image.open(f'../../v5/public/img/factions/seal-{k}.webp').convert('RGBA').resize((160, 160), Image.LANCZOS), 88)
SM = [[g, 'Arm', 'f-3-3'] if n == 'Arm' else [g, n, k] for g, n, k in SM]; SM.insert(0, ['Factions', 'Western Kingdom', 'f-0-1']); SM.sort(key=lambda x: [g['name'] for g in count.G].index(x[0]))
TM = [[g, n, f'k-tiles-{i}'] for i, (g, n, _) in enumerate(prompts.TS)]
h = open('page.html').read().replace("<script>{\n", "<script>{\nconst FS=" + json.dumps([[g, i, N] for i, g, _, N in prompts.FAM]) + ",QF=" + json.dumps(QF) + ",TB=" + json.dumps(table.T) + ";\nconst SM=" + json.dumps(SM) + ",FM=" + json.dumps(FM) + ",TM=" + json.dumps(TM) + ",CN=" + json.dumps(CN) + ";\nconst LIST=" + json.dumps(count.G, separators=(',', ':')) + ";\nconst P=" + json.dumps(P, separators=(',', ':')) + ";\n", 1)
h = h.replace('src="i/${k}-${i}${r?\'-r\':\'\'}.webp"', 'src="${P[`i/${k}-${i}${r?\'-r\':\'\'}.webp`]}"').replace('<img src="i/${k}-${i}.webp"', '<img src="${P[`i/${k}-${i}.webp`]}"').replace('.src=b.dataset.z', '.src=P[b.dataset.z]')
open(out + '/index.html', 'w').write(h); print(len(h) // 1024, 'KB', len(P), 'pictures')
