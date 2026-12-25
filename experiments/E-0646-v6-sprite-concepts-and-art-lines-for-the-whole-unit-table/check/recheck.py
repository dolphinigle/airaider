"""The picture check's own questions on the redrawn pictures, plus: is the fault the first drawing had still there?  python3 -B check/recheck.py [K] | report
Resumable, only pictures already drawn and not yet read; answers in redraw1/answers.jsonl (keyed by the file's time, so a second redraw is read anew)."""
import json, os, re, sys, tempfile
A = sys.argv[1:]; sys.argv = sys.argv[:1]; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), '/mnt/work/airaider-splash/pages/check1']
import redraw as W, lib, verify, bulk as B
R = W.R; OUT = R + '/answers.jsonl'; TMP = tempfile.mkdtemp(prefix='recheck-'); lib.END = float('inf')
def path(k, i): return f'{R}/splash/pics/{i}.png' if k == 'splash' else f'{R}/sheet/out/{W.q8(i)}.png'
stamp = lambda k, i: int(os.path.getmtime(path(k, i)))
def save(f, r):
    with lib.LOCK: open(OUT, 'a').write(json.dumps({**r, 'file': f, 'at': stamp(r['kind'], r['id'])}, ensure_ascii=False) + '\n')
B.path = path; B.save = save; verify.TMP = B.TMP = TMP; B.DONE.clear()
for l in open(OUT) if os.path.exists(OUT) else []:
    r = json.loads(l)
    if 'j' in r and os.path.exists(path(r['kind'], r['id'])) and r['at'] == stamp(r['kind'], r['id']): B.DONE[(r['kind'], r['id'], r['q'])] = r['j']
F = {(x['kind'], x['id']): x for x in W.F}; beast = lambda i: re.match(r'(wolfkin|catkin|dragonkin)-man/', i)
def face(k, i):
    from PIL import Image
    p = path(k, i); t = f'{TMP}/face-{k}-' + i.replace('/', '-'); m = Image.open(p).convert('RGB'); w, h = m.size; fs = []
    for n, b in ([('col', (int(w * .752), 0, w, h // 2)), ('l', (0, 0, int(w * .752), h))] if k == 'splash' else [(c, B.cellbox(m, c)) for c in (1, 5, 6)]): f = f'{t}-{n}.png'; B.big(m.crop(b), 1100).save(f); fs.append(f)
    return fs, B.T('face')
def one(k, i):
    x = F[(k, i)]; p = path(k, i); B.one(k, i); B.get(k, i, 'n', lambda: ([p], B.T('n-beast' if beast(i) else 'n')))
    if beast(i): [B.get(k, i, q, lambda: face(k, i)) for q in ('face-0', 'face-1')]
    if x['type'] != 'beast man painted human':
        c = re.search(r'Cell (\d+)', x['fault']); said = re.sub(r'^Cell \d+ \([^)]*\): ', '', x['fault'])
        mk = (lambda: ([p], B.fill('v-splash', order=B.ordsplash(i), claim=said).replace('Picture 1 is the painted scene, picture 2 the same scene enlarged around one spot.', 'The picture is a painted scene with four portraits beside it.'))) if k == 'splash' else (lambda: (B.cell(p, int(c.group(1)), k + '-' + i.replace('/', '-') + 'o'), B.fill('v-sheet', cell=c.group(1), order=B.ordcell(i, int(c.group(1))), claim=said)))
        [B.get(k, i, q, mk) for q in ('old-1', 'old-2')]
def report():
    ok = 0
    for (k, i), x in sorted(F.items(), key=lambda z: (z[1]['type'], z[0])):
        if not os.path.exists(path(k, i)): print('NOT DRAWN', k, i); continue
        a = {q: j for (kk, ii, q), j in B.DONE.items() if (kk, ii) == (k, i)}; s = []
        for q in ('f', 'g'):
            v = [j for z, j in a.items() if z.startswith(f'v-{q}-')]
            if sum(j.get('true') == 'yes' for j in v) * 2 >= max(len(v), 1) and v: s.append(f"new? {[(j.get('true'), j.get('glance'), j.get('fault')) for j in v]}")
        o = [a[z] for z in ('old-1', 'old-2') if z in a]
        if any(j.get('true') != 'no' for j in o): s.append(f"old fault? {[(j.get('true'), j.get('glance'), j.get('count'), j.get('fault')) for j in o]}")
        n = a.get('n', {}); fc = [a[z] for z in ('face-0', 'face-1') if z in a]
        if n.get('bare', 'none') != 'none' or n.get('head') == 'human' or n.get('body') == 'human skin': s.append(f'n {n}')
        if any(j.get('face') != 'muzzle' or 'human' in str(j.get('cover')) or j.get('cover') == 'mixed' for j in fc): s.append(f"face {[(j.get('face'), j.get('cover'), j.get('glance'), j.get('human_skin_where')) for j in fc]}")
        if a.get('k', {}).get('human_skin', 'no') != 'no': s.append(f"skin {[a[z].get('human_skin') for z in ('k', 'k-2', 'k-3') if z in a]}")
        if 'n' not in a: s.append('NOT READ')
        ok += not s; print('ok ' if not s else 'LOOK', x['level'], k, i, '|', x['type'], *(['|'] + s if s else []))
    print(ok, 'clean of', len(F))
if __name__ == '__main__':
    if A[:1] == ['report']: report()
    else: J = [z for z in F if os.path.exists(path(*z))]; lib.run(J, one, int(A[0]) if A else 3)
