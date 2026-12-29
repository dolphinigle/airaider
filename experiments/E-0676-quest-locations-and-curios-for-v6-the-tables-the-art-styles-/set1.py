#!/usr/bin/env python3
"""E-0676, THE FIRST SET from the art concept table: two rooms (one the boss's), the loot box, a prize and the barrier of each location (which ones: first.json).
set1.py table          the gate's table (raw/art-rows.json) from final/ and art/
set1.py prompts        every prompt of the set into prompts/ (q017-r5 room 5; q017-c4-9 curios 4 and 9 on a square sheet; q017-w13 curio 13 on a wide one)
set1.py draw N [q017 ..]   draws what is not drawn yet, N at once; stops when three in a row bring nothing (the limit). left: how many are missing
set1.py watch SECONDS  Haiku looks at what is drawn and not looked at yet; report: its remarks
SET=2 before any of these: the rest (rest.json, by rest.py): SET=2 python3 set1.py draw 10
set1.py mend N q017-w13 ..  draws faulty ones again (the old picture goes to raw/pics/first/)"""
from pic import PIC
import glob, json, os, re, runpy, subprocess, sys, threading, time, yaml
from concurrent.futures import ThreadPoolExecutor
PK = json.load(open('first.json')); FILE = {re.search(r'^location: (.*)$', open(f).read(3000), re.M)[1].strip('"\''): os.path.basename(f)[:-5] for f in glob.glob('final/*.yaml')}; LOC = {q: FILE[o['location']] for q, o in PK.items()}
REST = json.load(open('rest.json')) if os.path.exists('rest.json') else {}; SET = os.environ.get('SET', '1')
def ids(q): return first(q) | rest(q)
def rest(q):   # the other ten rooms and ten curios (rest.py deals them into sheets)
    d = yaml.load(open(f'final/{LOC[q]}.yaml'), Loader=yaml.CSafeLoader); R = [r['name'] for r in d['rooms']]; C = [c['name'] for c in d['curios']]; O = {}
    for w in REST.get(q, []):
        N = [C.index(x) + 1 for x in w.split(' + ')] if w not in R else []; O[f'{q}-r{R.index(w) + 1}' if w in R else f'{q}-c{N[0]}-{N[1]}' if len(N) > 1 else f'{q}-w{N[0]}'] = w
    return O
def first(q):
    o = PK[q]; d = yaml.safe_load(open(f'final/{LOC[q]}.yaml')); R = [r['name'] for r in d['rooms']]; C = [c['name'] for c in d['curios']]; a, b = sorted((C.index(o['loot']), C.index(o['prize'])))
    return {f"{q}-r{R.index(o['room']) + 1}": o['room'], f"{q}-r{R.index(o['boss']) + 1}": o['boss'], f'{q}-c{a + 1}-{b + 1}': f'{C[a]} + {C[b]}', f"{q}-w{C.index(o['barrier']) + 1}": o['barrier']}
def table():
    T = []
    for f in sorted(glob.glob('final/*.yaml')):
        l = os.path.basename(f)[:-5]; d = yaml.safe_load(open(f)); A = runpy.run_path(f'art/{l}.py')
        T += [dict(id=f"{l} | {r['name']}", concept=r['concept'], artConcept=v if isinstance(v := A['R'][r['name']], str) else v[0]) for r in d['rooms']] + [dict(id=f"{l} | {c['name']}", concept=c['concept'], artConcept=' AFTER: '.join(A['C'][c['name']][:2])) for c in d['curios']]
    json.dump(T, open('raw/art-rows.json', 'w'), ensure_ascii=False); print(len(T), 'rows')
def prompts():
    import artprompt as AP; J = []
    for q in PK: w = first(q) if SET == '1' else rest(q); o = AP.make(LOC[q], q, list(w.values())); assert set(o) == set(w), (q, set(o) ^ set(w)); J += list(w)
    json.dump(J, open(f'raw/set{SET}-ids.json', 'w')); print(len(J), 'prompts')
J = lambda: json.load(open(f'raw/set{SET}-ids.json')); has = lambda i: os.path.exists(PIC(f'raw/pics/{i}.png'))
def draw(n, qs):
    todo = [i for i in J() if not has(i) and (not qs or i[:4] in qs or i in qs)]; bad = [0]; lock = threading.Lock(); t0 = time.time(); print(len(todo), 'to draw', flush=True)
    def go(i):
        if bad[0] >= 3: return
        o = subprocess.run(['bash', 'draw.sh', i], capture_output=True, text=True).stdout.strip()
        with lock: bad[0] = 0 if has(i) else bad[0] + 1; print(round(time.time() - t0), o[:300], flush=True)
    with ThreadPoolExecutor(n) as ex: list(ex.map(go, todo))
    print('STOPPED: three in a row brought nothing (the limit?)' if bad[0] >= 3 else 'done', '| still missing', sum(not has(i) for i in J()))
def watch(sec):
    import pilotlook as PL, watch as W; PL.LOC |= LOC; P = 'raw/play/check/state.json'; S = json.load(open(P)) if os.path.exists(P) else {}; end = time.time() + sec; mt = lambda i: os.path.getmtime(PIC(f'raw/pics/{i}.png'))
    def go(i):
        if time.time() > end: return
        try: v, f = W.look(i, PL.rows(i)), W.FL.go(i) if '-r' in i else ''
        except Exception as x: return print('ERROR', i, repr(x)[:200])
        return i, dict(look=v, floor=f, when=mt(i))
    T = [i for i in J() if has(i) and time.time() - mt(i) > 5 and (i not in S or S[i]['when'] < mt(i))]
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(go, T):
            if r: S[r[0]] = r[1]
    json.dump(S, open(P, 'w')); print(len(T), 'were waiting,', len(S), 'looked at of', sum(map(has, J())), 'drawn')
def clear(i):   # a curio sheet must be mostly transparent; a painted background looks fine to Haiku
    from PIL import Image
    im = Image.open(PIC(f'raw/pics/{i}.png'))
    if '-r' in i: return True
    if im.mode != 'RGBA': return False
    h = im.getchannel('A').reduce(4).histogram(); return h[0] / sum(h) > .1
def mend(n, I):   # the old picture to raw/pics/first/, its prompt built anew, drawn again
    import artprompt as AP; os.makedirs('raw/pics/first', exist_ok=True)
    for i in I:
        k = 1
        while os.path.exists(PIC(f'raw/pics/first/{i}-{k}.png')): k += 1
        for e in ('png', 'webp'):   # both: the finished set is WebP, a newer drawing PNG
            if os.path.exists(f'raw/pics/{i}.{e}'): os.rename(f'raw/pics/{i}.{e}', f'raw/pics/first/{i}-{k}.{e}')
        AP.make(LOC[i[:4]], i[:4], [set1_name(i)])
    draw(n, I); print('no clear background:', [i for i in I if has(i) and not clear(i)])
set1_name = lambda i: ids(i[:4])[i]
def report():
    S = json.load(open('raw/play/check/state.json')); R = {i: v for i, v in S.items() if v['look'] != 'OK' or 'FAIL' in v['floor']}; print(len(S), 'looked at,', len(R), 'with a remark')
    for i in sorted(R): print(i, R[i]['look'][:330], '| FLOOR ' + R[i]['floor'][:140] if 'FAIL' in R[i]['floor'] else '')
if __name__ == '__main__':
    a = sys.argv[1:]; {'table': table, 'prompts': prompts, 'report': report, 'left': lambda: print(sum(not has(i) for i in J()), 'missing')}[a[0]]() if len(a) == 1 else draw(int(a[1]), a[2:]) if a[0] == 'draw' else mend(int(a[1]), a[2:]) if a[0] == 'mend' else watch(float(a[1]))
