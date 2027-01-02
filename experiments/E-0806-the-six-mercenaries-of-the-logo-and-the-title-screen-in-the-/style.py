"""style.py: how near a splash is to the finished cast's style. For each of ours: a sheet with six finished splashes of the same people (by chance) and ours among them at a dealt place; Haiku, blind, names the odd one out by drawing style. Also numbers: line darkness, colour, shading steps.   style.py [dir]"""
import sys, random, pathlib, subprocess, re, collections; import numpy as np; from PIL import Image; from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).resolve().parent; P = pathlib.Path('/mnt/work/airaider/airaider-splash-v6/pics'); L = next(H.parent.glob('E-0792*')) / 'look.py'; D = H / (sys.argv[1] if len(sys.argv) > 1 else 'raw/pics'); (H / 'raw/style').mkdir(exist_ok=True)
allp = [p for p in P.rglob('*') if p.suffix in ('.webp', '.png') and 'thrall' not in p.name]
def table(p): return [q for q in allp if str(q.relative_to(P)).replace('/', '~').startswith(p.name.split('~')[0])]
def scene(p): im = Image.open(p).convert('RGB'); return im.crop((0, 0, round(im.width * .74), im.height)).resize((444, 600), Image.LANCZOS)
def nums(im):
    a = np.asarray(im).astype(float); g = a.mean(2); s = (a.max(2) - a.min(2)) / (a.max(2) + 1); gx = np.abs(np.diff(g, axis=1)); return dict(dark=round(float((g < 35).mean()), 3), sat=round(float(s.mean()), 2), edge=round(float((gx > 40).mean()), 3), flat=round(float((gx < 1.5).mean()), 2))
def one(a):
    p, k = a; r = random.Random(f'{p.name}{k}'); six = r.sample(table(p), 5); at = r.randrange(6); ims = [scene(q) for q in six]; ims.insert(at, scene(p)); W = Image.new('RGB', (3 * 454, 2 * 610), 'white')
    for i, im in enumerate(ims): W.paste(im, (i % 3 * 454, i // 3 * 610))
    f = H / f'raw/style/{p.stem}-{k}.png'; W.save(f); t = subprocess.run(['python3', str(L), str(f), 'Six pictures, 1 to 3 in the upper row, 4 to 6 in the lower. Judge only the drawing style (outlines, shading, colouring, finish, faces), never who or what is shown. One may come from another artist. Reply first with its number, or 0 if all are one hand, then one short sentence why.'], capture_output=True, text=True).stdout.strip()
    m = re.search(r'\d', t); return p, at + 1, int(m.group()) if m else -1, t.replace('\n', ' ')[:230]
if __name__ == '__main__':
    ours = sorted(D.glob('*~*.png')); jobs = [(p, k) for p in ours for k in range(4)]
    print('cast', {k: round(float(np.mean([nums(scene(q))[k] for q in random.Random(1).sample(allp, 40)])), 3) for k in ('dark', 'sat', 'edge', 'flat')})
    for p in ours: print(p.stem, nums(scene(p)))
    hit = collections.Counter()
    with ThreadPoolExecutor(8) as e:
        for p, at, said, t in e.map(one, jobs): hit[p.stem] += at == said; print(p.stem[:34], 'ours', at, 'named', said, '|', t)
    print('named as the odd one, of 4 (chance under 1):', dict(hit))
