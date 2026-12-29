"""The lands in the other seasons: every summer mark looked at again in the same place of the winter, spring and autumn paintings (the deep ground is the same all year, but for the Mountains), and in spring the trees in blossom.
  python3 -B landseasons.py -> raw/lands-seasons.json: {land: {layer: [marks with "seasons": the ones it shows in]}}; answers kept in raw/a"""
from mark import *; import collections; LD = '/mnt/work/airaider/assets/v6/land/'; J = json.load(open(LD + 'lands.json'))['lands']; M = json.load(open(H + '/raw/lands-ok.json')); SE = ['winter', 'spring', 'autumn']; IM = {}
def pic(land, lay, s): p = (J[land]['deep'] if lay == 'deep' else {})[s] if lay == 'deep' else J[land]['seasons'][s].get(lay); return p if isinstance(p, str) else None
def im(p): IM[p] = IM.get(p) or Image.open(LD + p).convert('RGBA'); return IM[p]
A = [(l, k, i, s) for l, v in M.items() for k, E in v.items() for i, e in enumerate(E) for s in SE if pic(l, k, s) and pic(l, k, s) != pic(l, k, 'summer')]; print(len(A), 'to look at', flush=True)
def tile(l, k, i, s, n):
    e = M[l][k][i]; a = im(pic(l, k, s)); w, h = a.size; b = max(200, e['w'] * w * .75, e['h'] * h * .75); x, y = e['x'] * w, e['y'] * h; t = Image.new('RGB', (330, 330), '#8c8c8c'); c = a.crop(tuple(map(round, (x - b, y - b, x + b, y + b)))).resize((330, 330), Image.LANCZOS); t.paste(c, (0, 0), c); d = ImageDraw.Draw(t); q = (e['w'] * w / b * 82, e['h'] * h / b * 82); d.rectangle((165 - q[0], 165 - q[1], 165 + q[0], 165 + q[1]), outline='#ff00d4', width=3); d.rectangle((0, 0, 40, 26), fill='#000'); d.text((6, 4), str(n), fill='#fff', font=F); return t
def sheet(z):
    j, G = z
    def go():
        S = Image.new('RGB', (1340, 1010), '#222'); [S.paste(tile(*g, n + 1), (5 + n % 4 * 334, 5 + n // 4 * 334)) for n, g in enumerate(G)]; p = f'{H}/raw/a/ls-{j}.jpg'; S.save(p, quality=90)
        T = '\n'.join(f"{n + 1} ({g[3]}): {M[g[0]][g[1]][g[2]]['kind']}, in summer: {M[g[0]][g[1]][g[2]]['on']}" for n, g in enumerate(G)); q = f'Numbered close-ups of painted scenery in one season. In summer the thing in the pink box moved or shone. What is in the box NOW? "same" (still running, foaming, in blossom, glowing), "frozen" (water turned to ice, or under snow), "gone" (not there: no blossom, another thing, bare).\n{T}\nAnswer with only JSON: {{"1": "same", ...}}'
        for _ in range(3):
            try: r = json.loads(re.search(r'\{.*\}', read_haiku([p], q, 'You read pictures strictly and honestly.'), re.S)[0]); os.remove(p); return [str(r[str(n + 1)]) for n in range(len(G))]
            except Exception as e: err = e
        raise err
    return keep(f'ls-{j}', go)
def spring(z):
    l, k = z; p = pic(l, k, 'spring')
    def go():
        g = grid(im(p), f'sp-{l}-{k}', 1500); q = 'Painted scenery in spring (cut-out layers may lie on grey). A grid lies over it; the numbers along the top and the left side (0 to 100) are percent of the picture. Where do trees or bushes stand in full blossom, so that petals would fall from them? One box round each crown or group of crowns, at most 8, the clearest first; small flowers in the grass do not count; [] when none. Answer with only JSON: {"trees": [{"box": [left, top, right, bottom], "color": "#hex of the petals"}]}'
        for _ in range(3):
            try: r = json.loads(re.search(r'\{.*\}', read_haiku([g], q, 'You read places on a grid exactly.'), re.S)[0])['trees']; os.remove(g); return r
            except Exception as e: err = e
        raise err
    a = np.asarray(im(p))[..., 3]; return [dict(kind='petals', on='tree in blossom', color=t['color'], strength=2, seasons=['spring'], **box(t)) for t in keep(f'sp-{l}-{k}', go) if re.fullmatch('#[0-9a-fA-F]{6}', str(t.get('color'))) and (cutout(a, box(t)) > 60).mean() > .15]
G = [A[i:i + 12] for i in range(0, len(A), 12)]; LS = [(l, k) for l, v in J.items() for k in v['seasons']['spring'] if pic(l, k, 'spring') and k not in ('glow',)]
[im(pic(l, k, s)) for l, k, i, s in A]; [im(pic(l, k, 'spring')) for l, k in LS]
with X(6) as ex: V, B = ex.map(sheet, enumerate(G)), ex.map(spring, LS); V, B = sum(V, []), list(B)
C = collections.Counter()
for v in M.values():
    for E in v.values(): [e.update(seasons=['spring', 'summer', 'autumn', 'winter']) for e in E]
for (l, k, i, s), v in zip(A, V):
    C[(s, v)] += 1
    if v != 'same': M[l][k][i]['seasons'].remove(s)
for (l, k), E in zip(LS, B):
    old = [e for e in M.get(l, {}).get(k, []) if e['kind'] == 'petals' and 'spring' in e['seasons']]; M.setdefault(l, {}).setdefault(k, []); M[l][k] += [e for e in E if not any(abs(e['x'] - o['x']) < (e['w'] + o['w']) * .4 and abs(e['y'] - o['y']) < (e['h'] + o['h']) * .4 for o in old)]
json.dump(M, open(H + '/raw/lands-seasons.json', 'w'), indent=1); print(dict(C)); print('blossom in spring:', {f'{l}-{k}': len(E) for (l, k), E in zip(LS, B) if E})
for l, v in M.items(): print(l, 'frozen or gone in winter:', collections.Counter(e['kind'] for E in v.values() for e in E if 'winter' not in e['seasons'] and 'summer' in e['seasons']))
