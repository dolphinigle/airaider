"""The page of every icon: python3 all.py OUT. Cuts each sheet once (raw/cut/ID-n.webp, and -r with a paper rim), packs a picture a group (OUT/g/), writes OUT/index.html. Contact sheets for a check: raw/contact/"""
import re, json, os, sys, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.abspath(__file__)))
GRID = {'ic-b': 4}
def cut(k):
    src = f'raw/pics/{k}.png'; n = GRID.get(k, 2); out = [f'raw/cut/{k}-{c}.webp' for c in range(n * n)]
    if not os.path.exists(src): return f'{k} NOT DRAWN'
    if all(os.path.exists(f) and os.path.getmtime(f) > os.path.getmtime(src) for f in out): return ''
    im = Image.open(src).convert('RGBA'); px0 = np.asarray(im); a = px0[..., 3]; W, H = im.size
    lab, m = nd.label(nd.binary_dilation(a > 40, iterations=6)); size = nd.sum(a > 40, lab, range(m + 1)); cell = np.zeros(m + 1, int) - 1; msg = []
    for j, ((y, x), sl) in enumerate(zip(nd.center_of_mass(a > 40, lab, range(1, m + 1)), nd.find_objects(lab)), 1):
        if size[j] > 300: cell[j] = min(n - 1, int(y * n / H)) * n + min(n - 1, int(x * n / W))
        if max(sl[0].stop - sl[0].start, sl[1].stop - sl[1].start) > 1.35 * W / n: msg.append('TWO CELLS JOINED')
    if (np.r_[a[0], a[-1], a[:, 0], a[:, -1]] > 40).sum() > 8: msg.append('touches the edge')
    m = cell[lab]
    for c, f in enumerate(out):
        ys, xs = np.where((m == c) & (a > 40))
        if not len(ys): msg.append(f'EMPTY {c}'); continue
        p = px0.copy(); p[m != c] = 0; b = Image.fromarray(p).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); s = int(max(b.size) * 1.08); q = Image.new('RGBA', (s, s)); q.paste(b, ((s - b.width) // 2, (s - b.height) // 2)); q = q.resize((384, 384), Image.LANCZOS); q.save(f, quality=92)
        al = q.split()[3].point(lambda v: 255 if v > 90 else 0).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(1.5)); r = Image.new('RGBA', q.size, (243, 233, 211, 0)); r.putalpha(al); r.alpha_composite(q); r.save(f[:-5] + '-r.webp', quality=92)
    return f'{k} ' + ', '.join(msg) if msg else ''
def pack(j):
    f, ids, z, rim = j;P = [f"raw/cut/{k}{'-r' if rim else ''}.webp" for k in ids]; n = f + '.ids'; w = ' '.join(ids)
    if os.environ.get('SEED') and '/nw' not in f: open('raw/pack-' + os.path.basename(n), 'w').write(w); return ''   # the pictures there are known to be right
    if os.path.exists(f) and os.path.exists('raw/pack-' + os.path.basename(n)) and open('raw/pack-' + os.path.basename(n)).read() == w and all(not os.path.exists(p) or os.path.getmtime(p) < os.path.getmtime(f) for p in P): return ''   # nothing new in this picture
    open('raw/pack-' + os.path.basename(n), 'w').write(w); C = min(10, len(ids)); s = Image.new('RGBA', (C * z, -(-len(ids) // C) * z))
    for i, k in enumerate(ids):
        p = f"raw/cut/{k}{'-r' if rim else ''}.webp"
        if os.path.exists(p): s.paste(Image.open(p).convert('RGBA').resize((z, z), Image.LANCZOS), (i % C * z, i // C * z))
    s.save(f, quality=88, method=4); return ''
def contact(j):
    n, L = j; s = Image.new('RGB', (1040, 1160), (244, 234, 211)); d = ImageDraw.Draw(s); ft = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    for i, (k, name) in enumerate(L): q = Image.open(f'raw/cut/{k}.webp').convert('RGBA').resize((250, 250), Image.LANCZOS); x, y = 5 + i % 4 * 260, 5 + i // 4 * 290; s.paste(q, (x, y), q); d.text((x + 4, y + 256), f'{i + 1}. {name}'[:30], (40, 28, 16), font=ft)
    s.save(f'raw/contact/{n:02}.png'); return ''
if __name__ == '__main__':
    out = sys.argv[1]; [os.makedirs(x, exist_ok=True) for x in (out + '/g', 'raw/cut', 'raw/contact')]
    import rest, signs, prompts as p; from table import T
    W = rest.W; NAMES = json.load(open('names.json')) if os.path.exists('names.json') else {}
    PICK = [(n, [T[g][n], w], [W[g, n], f'n-{(17 + i) % 5}-{(17 + i) // 5}']) for i, (g, (n, w)) in enumerate(zip(('Goods', 'Skills and attributes', 'Peoples, bodies, marks'), p.ALT))]
    PICK = [x for x in PICK if x[0] != 'Strength']; PICK += [(t, w, [f'{k}-{c}' for c in range(len(w))]) for t, w, k in [('Strength', p.STR, 'r-str'), ('Roguery', p.ROG, 'r-rog'), ('Soldier', p.SOL, 'r-sol'), ('Discipline', p.DIS, 'r-dis'), ('Control', p.CTL, 'r-ctl'), ('Captive buildings, the tab', p.CAG, 'r-cag'), ('Quest buildings, the tab', [w for _, w in p.QST[:2]], 'r-qst')]]
    CMP = [[t, [n for n in N if t != 'Workshops']] for t, N in (({'pre': 'Prestige', 'gat': 'Gatherers', 'wrk': 'Workshops', 'mor': 'Morale', 'cap': 'Captives', 'qst': 'Quest and other'}[f[2:5]], N) for f, N in rest.FAMS.items()) if t != 'Workshops']; ck = [f'{o}-{signs.key(n)}' for _, N in CMP for n in N for o in ('was', 'on')]
    also = {}
    for g in T:
        for n, w in T[g].items():
            if w[:2] == '= ': also.setdefault(tuple(w[2:].split(' / ')), []).append(f'{n} ({g.lower()})')
    G = []; fam = {n: x for x, N in rest.FAMS.items() for n in N}; FN = {x[0]: x[1] for x in p.FAM}
    for g in ['Buildings'] + [x for x in T if x != 'Buildings']:
        sub = [(f'Buildings: {FN[f]}', N) for f, N in rest.FAMS.items()] if g == 'Buildings' else [(g, list(T[g]))]
        for t, N in sub:
            L = [[n, T[g][n], W[g, n], ', '.join(also.get((g, n), []))] for n in N if (g, n) in W]; G.append([t, L, 1 if g in ('Abilities', 'Second recipe tiles') else 0])
    i = next(k for k, x in enumerate(G) if not x[0].startswith('Buildings')); G[i:i] = [['Buildings without a sign', [[n, T['Buildings'][n], rest.PLAIN[n], ''] for n in p.BLD], 0], ['The empty signs', [[{'pre': 'Prestige', 'gat': 'Gatherers', 'wrk': 'Workshops', 'mor': 'Morale', 'cap': 'Captives', 'qst': 'Quest and other', 'alt1': 'Spare 1', 'alt2': 'Spare 2', 'alt3': 'Spare 3'}[f], w, f'sign-{f}', ''] for f, w in p.SIGN2[:2] + [p.SIGN[2]] + p.SIGN2[2:]], 0]]
    ks = sorted({i[2].rsplit('-', 1)[0] for _, L, _ in G for i in L if i[2][:3] != 'on-' and i[2][:5] != 'sign-' and i[2][:4] != 'fac-'} | {k.rsplit('-', 1)[0] for _, _, K in PICK for k in K})
    with ProcessPoolExecutor(3) as ex:
        for r in ex.map(cut, ks, chunksize=4):
            if r: print(r)
        J = [(f'{out}/g/{i:02}{r}.webp', [x[2] for x in L], z, r) for i, (_, L, _) in enumerate(G) for r, z in (('', 256), ('r', 112))] + [(f'{out}/g/pick{r}.webp', [k for _, _, K in PICK for k in K], z, r) for r, z in (('', 256), ('r', 112))] + [(f'{out}/g/cmp{r}.webp', ck, z, r) for r, z in (('', 256), ('r', 112))]
        list(ex.map(pack, J))
        if '-c' in sys.argv:
            new = [(x[2], x[0]) for _, L, _ in G for x in L if x[2][:2] == 'z-']; list(ex.map(contact, [(j // 16, new[j:j + 16]) for j in range(0, len(new), 16)])); print('contact sheets', -(-len(new) // 16), 'icons', len(new))
    # the missing icons (missing.py): drawn ones as pictures, the others in words
    at = {}; [at.update(json.load(open(f))) for f in ('missing-at-a.json', 'missing-at-z.json') if os.path.exists(f)]; NW = {}
    for r in json.load(open('missing.json')): NW.setdefault(re.sub(r' [\d.]+★$', '', r['name']) if r['group'] == 'Items' else r['group'], []).append([r['name'], r['artConcept'], at.get(r['id'])])
    NW = sorted(NW.items(), key=lambda x: not x[1][0][2]); nk = [i[2] for _, L in NW for i in L if i[2]]; [pack((f'{out}/g/nw{r}.webp', nk, z, r)) for r, z in (('', 256), ('r', 112))]
    h = open('all.html').read().replace('/*DATA*/', 'const NW=' + json.dumps([[t, [[n, w, nk.index(k) if k else -1] for n, w, k in L]] for t, L in NW], ensure_ascii=False) + ',NN=' + str(len(nk)) + ';' + 'const G=' + json.dumps([[t, [[n, w, a] for n, w, _, a in L], o] for t, L, o in G], ensure_ascii=False, separators=(',', ':')) + ',PK=' + json.dumps([[t, w] for t, w, _ in PICK], ensure_ascii=False) + ',CM=' + json.dumps(CMP, ensure_ascii=False) + ';')
    open(out + '/index.html', 'w').write(h); print(len(G), 'groups', sum(len(L) for _, L, _ in G), 'icons', sum(os.path.getsize(f'{out}/g/{f}') for f in os.listdir(out + '/g')) // 1024, 'KB')
