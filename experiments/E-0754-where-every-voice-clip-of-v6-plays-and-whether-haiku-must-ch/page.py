"""The page -> raw/page (index.html, img/, <who>.json with the clips).  python3 page.py"""
import json, sys, re, subprocess, pathlib, collections, base64, html
import trial; from places import P, RULES, NONE, OWN, LINE
H = trial.H; X = H.parent; O = H / 'raw/page'; (O / 'img').mkdir(parents=True, exist_ok=True)
E7, E9, E1 = (next(X.glob(f'E-{n}-*')) for n in ('0747', '0749', '0751')); sys.path[:0] = [str(E9), str(E7), str(E1)]
import check, sets, fight, noises, full
IMG = H.parents[1] / 'docs/img/concept-art'; FIN = next(X.glob('E-0684*')) / 'final'
KINDS = [(r[0], r[4]) for g in noises.N for r in g[2]]; key = lambda k: k.lower().replace(' ', '-')
WHO = [('grump', 'Grump', 'a merc, him', 'grump', 'man'), ('tsundere', 'Tsundere', 'a merc, her', 'tsundere', 'woman'), ('defiant', 'Defiant', 'a thrall, her', 'thrall-defiant', 'woman'), ('survivor', 'Cheerful survivor', 'a thrall, him', 'thrall-cheerful-survivor', 'man')]
def files(w):  # kind -> [(words, wav)]
    R = {}
    for k, n in KINDS:
        if w == 'grump': L = [(sets.S[('grump', 'man')][k][i][0], sets.O / 'clips' / f'grump-man_{key(k)}-{i+1}.wav') for i in range(n)]
        elif w == 'defiant': L = [(sets.S[('thrall: Defiant', 'woman')][k][i][0], sets.O / 'clips' / f'thrall-defiant-woman_{key(k)}-{i+1}.wav') for i in range(n)]
        elif w == 'survivor': L = [(full.S[full.W[2]][k][i][0], full.O / 'clips' / f'full-cheerful-survivor-m_{key(k)}-{i+1}.wav') for i in range(n)]
        else:
            T = sets.S[('tsundere', 'woman')][k]; f = k in ('Attack', 'Attacking', 'Hurt', 'Knocked out')
            L = [(T[i][0], fight.O / f's-{key(k)}-{i+1}-1.wav' if f else E9 / 'raw/clips' / f'{key(k)}-{i+1}.wav') for i in range(n)]
        R[k] = [x for x in L if x[1].exists()]
        if len(R[k]) != n: print('missing', w, k, len(R[k]), n)
    return R
V = {}
for w, *_ in WHO:
    F = files(w); C = {}
    for k, L in F.items():
        for i, (t, f) in enumerate(L): a, r = check.pcm(f); C[k, i] = (*check.trim(a, r), r)
    top = max(m for _, m, _ in C.values()); D = {}
    for (k, i), (a, m, r) in C.items():
        g = 28000 / top * (1 if m > .3 * top else min(2, .3 * top / max(m, 1))); pcm = check.array.array('h', (max(-32768, min(32767, int(v * g))) for v in a)).tobytes()
        D.setdefault(k, []).append([F[k][i][0], base64.b64encode(subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 's16le', '-ar', str(r), '-ac', '1', '-i', '-', '-b:a', '64k', '-f', 'mp3', '-'], input=pcm, capture_output=True, check=True).stdout).decode()])
    (O / f'{w}.json').write_text(json.dumps(D, ensure_ascii=False)); V[w] = {k: [x[0] for x in L] for k, L in D.items()}
# the written lines beside each place, and Haiku's choice for those that are read
def line(who, sex, k):
    d = json.loads((FIN / f'{who}.json').read_text()); v = d['own']['Cooking'][sex].get(OWN[k[4:]]) if k.startswith('own:') else (d['lines'].get(k) or {}).get(sex)
    return (v or [None])[0]
S = {}; ask = []
for g, ps in P:
    for name, img, rows in ps:
        for r in rows:
            if r['line'] in ('', 'envoy', 'person'): continue
            for w, n, what, f, sex in WHO:
                t = line(f, sex, r['line'])
                if t: S[r['line'], w] = [t, None]; (r['kind'] in (LINE, None)) and ask.append((r['line'], w, n, t))
C = H / 'examples.json'; old = json.loads(C.read_text()) if C.exists() else {}
todo = [x for x in ask if x[3] not in old]
if todo:
    o, c = trial.ask(trial.SYS, '\n'.join(f"{i}. [{n}; {k.split('/')[-1].replace('own:', '')}] {t}" for i, (k, w, n, t) in enumerate(todo)), 'haiku')
    for m in re.finditer(r'^\s*(\d+)[.:]?\s+(.+?)\s*$', o, re.M):
        if m[2] in trial.KINDS: old[todo[int(m[1])][3]] = m[2]
    C.write_text(json.dumps(old, ensure_ascii=False, indent=1)); print('asked', len(todo), 'missing', [x for x in todo if x[3] not in old])
for (k, w, n, t) in ask: S[k, w][1] = old.get(t, 'Telling')
K = json.loads((trial.T / 'haiku.json').read_text())['k']; share = collections.Counter(K.values()); N = len(K); use = collections.defaultdict(list)
places = []
for g, ps in P:
    G = []
    for name, img, rows in ps:
        out = O / 'img' / (img.replace('/', '-').rsplit('.', 1)[0] + '.webp')
        if not out.exists(): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(IMG / img), '-vf', 'scale=1100:-2', '-quality', '80', str(out)], check=True)
        G.append(dict(name=name, img='img/' + out.name, rows=[dict(when=r['when'], kind=r['kind'], new=r['new'], note=r['note'], sp=r['line'] if r['line'] in ('envoy', 'person') else '', ex={w: S.get((r['line'], w)) for w, *_ in WHO} if r['line'] not in ('', 'envoy', 'person') else None) for r in rows]))
        for r in rows:
            if r['kind'] not in (None, LINE, 'Any'): use[r['kind']].append(f"{name}: {r['when'][0].lower() + r['when'][1:]}")
    places.append(dict(name=g, places=G))
clips = [dict(k=k, n=n, use=use.get(k, []), share=round(100 * share[k] / N, 1) if k in trial.KINDS else None) for k, n in KINDS]
scenes = json.loads((H / 'scenes.json').read_text())
for s in scenes:
    out = O / 'img' / ('turn-' + s['img'] + '.webp'); s['img'] = 'img/' + out.name
    if not out.exists(): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(IMG / 'screens' / (out.stem[5:] + '.jpg')), '-quality', '86', str(out)], check=True)
data = dict(scenes=scenes, places=places, rules=RULES, none=NONE, who=[dict(id=w, name=n, what=t) for w, n, t, *_ in WHO], clips=clips)
(O / 'index.html').write_text((H / 'page.html').read_text().replace('/*DATA*/', json.dumps(data, ensure_ascii=False).replace('</', '<\\/')))
print('ok', sum(len(G['rows']) for g in places for G in g['places']), 'rows', [f'{f.name} {f.stat().st_size//1024}K' for f in O.glob('*.*')]); print([c['k'] for c in clips if not c['use'] and not c['share']])
