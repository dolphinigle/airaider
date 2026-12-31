"""The 325 into the cast (D-1103 point 4047). Mercs into E-0564's tables, combat thralls into E-0707's, as E-0758 new10.py did.
  python3 -B join.py install     rows, splash lines, ADDED; what fix.py and E-0769 (overrides, the bulge) changed in a picture is changed in its row and line first. Runs once
  python3 -B join.py pictures    raw/pics and E-0769's into the final splash folder as PNG, with their prompts and merged.json
  python3 -B join.py webp        those to WebP, their faces cut out; the PNG copies go"""
import sys, os, json, glob, re, collections; H = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(f'{H}/../E-0{n}-*')[0]; J = lambda f: json.load(open(f)); sys.path.insert(0, H)
from broken_out import put
import fix
TH = lambda i: '/thrall-' in i; BULGE = [x['id'] for x in J(X(769) + '/picks.json')]
def people():
    R = {f'{os.path.basename(f)[:-5]}/{i}': x for f in sorted(glob.glob(H + '/rows/*-*.json')) for i, x in J(f).items()}; C = {f'{os.path.basename(f)[:-5]}/{i}': x for f in sorted(glob.glob(H + '/concepts/*-*.json')) for i, x in J(f).items()}
    C = {**J(H + '/pilot/splash.json'), **C}; assert len(R) == 325 and set(R) <= set(C), (len(R), sorted(set(R) - set(C))[:5]); O = J(X(769) + '/overrides.json')
    for i in R:
        o = O.get(i, {}) if i in BULGE else {}; r = {**R[i], **o.get('row', {})}; c = {**C[i], **o.get('concept', {})}
        if i in BULGE: r['bulge'] = 'large'
        for k, a, b in fix.ROWS.get(i, []): assert a in r[k], (i, k, a); r[k] = r[k].replace(a, b)
        for a, b in fix.F.get(i.replace('/', '~'), []): c = {k: v.replace(a, b) if isinstance(v, str) else v for k, v in c.items()}
        R[i], C[i] = r, c
    return R, C
def install():
    R, S = people(); N = collections.Counter(); D = []   # all is worked out first, then written. animal, form and transform stay away: the three new natural fighters use their own hardened hands and never become a beast
    Q = {}
    def rd(f):
        if f not in Q: raw = open(f).read() if os.path.exists(f) else '[\n ]\n'; Q[f] = (json.loads(raw), raw)   # a style whose looks were all sorted out of the old thralls (E-0707 sort.py) has no file yet
        return Q[f][0]
    for i in sorted(R):
        t, r = i.split('/'); g = R[i]['group']; q = rd(f'{X(707 if TH(i) else 564)}/tables/{t}/rows/{g}.json'); mates = {y['id'] for y in q}; assert r not in mates and R[i]['id'] == r, i
        miss = set.intersection(*[set(y) for y in q]) - set(R[i]) - {'lowerGarment', 'animal', 'form', 'transform'} if q else set(); assert not miss, (i, miss); q.append(R[i])
        for f in [f'{X(707)}/splash/tables/{t}.json'] if TH(i) else glob.glob(f'{X(620)}/{t}-merc/batches/*.json') + (glob.glob(X(614) + '/batches/*.json') if t == 'wolfkin-man' else []):
            q = rd(f); k = next((y for y in q if y['id'] in mates), None)
            k = k or (TH(i) and q[0])
            if k: assert r not in {y['id'] for y in q}, i; q.append({**{a: ('' if isinstance(v, str) else []) for a, v in k.items() if a not in S[i]}, **S[i], 'id': r}); break
        else: raise SystemExit('no splash file ' + i)
        if not TH(i): N[t, g] += 1
    for f, (q, raw) in Q.items():
        if json.loads(raw) != q: put(f, q, raw)
    f = X(564) + '/unit_table.py'; s = open(f).read(); m = re.search(r'^ADDED = (\{.*?\})', s, re.M); A = eval(m[1])
    for k, v in N.items(): A[k] = A.get(k, 0) + v
    open(f, 'w').write(s[:m.start(1)] + repr({k: v for k, v in A.items() if v}) + s[m.end(1):]); print(len(R), 'in;', sum(N.values()), 'mercs,', len(R) - sum(N.values()), 'combat thralls')
def pictures():
    import shutil; R, _ = people(); V = '/mnt/work/airaider/airaider-splash-v6/'; f = V + 'merged.json'; raw = open(f).read(); M = json.loads(raw); c = collections.Counter(); E = {i: 769 if i in BULGE else 763 for i in sorted(R)}; N = lambda i: i.replace('/', '~')
    for i in E: assert os.path.exists(f'{X(E[i])}/raw/pics/{N(i)}.png') and os.path.exists(f'{X(E[i])}/prompts/{N(i)}.txt') and not glob.glob(f'{V}pics/{i}.*'), i
    for i in E: shutil.copy2(f'{X(E[i])}/raw/pics/{N(i)}.png', f'{V}pics/{i}.png'); shutil.copy2(f'{X(E[i])}/prompts/{N(i)}.txt', f'{V}prompts/{i}.txt'); M[i] = f'E-0{E[i]}'; c[E[i]] += 1
    put(f, M, raw); print(dict(c), len(M), 'people in merged.json')
def key1(i):
    import subprocess, tempfile, shutil; from PIL import Image
    V = '/mnt/work/airaider/airaider-splash-v6/'; f, o = f'{V}pics/{i}.png', f'{V}keyed/{i}.webp'
    if os.path.exists(o): return i, 'before'
    w = tempfile.mkdtemp(); r = subprocess.run(['nice', 'python3', '-B', X(619) + '/facekey.py', f, w + '/k.png'], capture_output=True, text=True)
    if not os.path.exists(w + '/k.png'): shutil.rmtree(w); return i, 'FAILED ' + r.stderr[-160:]
    im = Image.open(w + '/k.png'); im.save(o + '.part', 'WEBP', quality=95, method=4, exact=True); s = os.stat(f); os.utime(o + '.part', ns=(s.st_atime_ns, s.st_mtime_ns)); os.replace(o + '.part', o); shutil.rmtree(w); return i, 'ok'
def webp():
    """the way of E-0710 splash_webp.py: WebP 95 beside the PNG, the four faces cut out; then the PNG copies go (the originals stay in raw/pics, which the sheets are drawn from, and in Drive)"""
    import subprocess, filecmp; from concurrent.futures import ProcessPoolExecutor; from PIL import Image; R, _ = people(); V = '/mnt/work/airaider/airaider-splash-v6/'
    print('to_webp', subprocess.run(['nice', 'python3', '-B', H + '/../../tools/art-archive/to_webp.py', 'convert', V + 'pics', '--jobs', '2'], capture_output=True, text=True).stdout[-400:], flush=True)
    with ProcessPoolExecutor(3) as x: K = list(x.map(key1, sorted(R)))
    bad = [k for k in K if k[1] not in ('ok', 'before')]; print('cut out', len(K) - len(bad), 'failed', bad[:3]); gone = 0
    for i in R:
        a = f'{V}pics/{i}.png'; o = f"{X(769 if i in BULGE else 763)}/raw/pics/{i.replace('/', '~')}.png"; w = a[:-3] + 'webp'
        if os.path.exists(a) and os.path.exists(w) and os.path.exists(f'{V}keyed/{i}.webp') and Image.open(w).size == Image.open(a).size and filecmp.cmp(a, o, shallow=False): os.remove(a); gone += 1
    print(gone, 'PNG copies gone;', sum(os.path.exists(f'{V}pics/{i}.webp') for i in R), 'WebP of', len(R))
if __name__ == '__main__': {'install': install, 'pictures': pictures, 'webp': webp}[sys.argv[1]]()
