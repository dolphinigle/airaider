"""Haiku reads every written line once and gives it its expression: one of the 19 kinds of trial.py (the clip that plays; the face and the pose follow from it).
python3 expr.py run [--lanes 16] [--voices "a;b"] | left | final | judge N
raw/expr/<file>.jsonl: [key, sex, number, kind] a line, resumes. final/<archetype>.json: {moment: {man: [kind, ...], woman: [...]}} in the order of E-0684 final/."""
import json, sys, re, time, random, threading, collections, pathlib
from concurrent.futures import ThreadPoolExecutor
import trial; from trial import KINDS, LIST, H
R = H / 'raw/expr'; R.mkdir(parents=True, exist_ok=True); FIN = next(H.parent.glob('E-0684*')) / 'final'; A = sys.argv
opt = lambda n, d=None: A[A.index(n) + 1] if n in A else d
FIXED = ('orders/Put to bed', 'curio/', 'road/', 'retire/', 'year/', 'skill/', 'building/'); OWN = ('Greeting',)  # these always play one kind; the everyday remark is out for now (point of 2026-12-30)
OLD = ()  # voices whose lines wait to be written again: left out
DOC = {}
for m in re.finditer(r'^### (.+?)\n(.*?)(?=^##)', (H.parents[1] / 'docs/design/archetypes.md').read_text() + '\n##', re.S | re.M):
    w, t = (re.search(r'\*\*%s:\*\* (.+)' % k, m[2]) for k in ('Who', 'Talks')); w and t and DOC.setdefault(re.sub(r'[^a-z]', '', m[1].split('(')[0].split(' · ')[0].lower()), w[1] + ' ' + t[1])
SYS = f"""In a fantasy game a line appears in a speech bubble over somebody's head, and as it appears they make one short recorded sound of their own: one or two words or a noise, not the line itself. The same choice gives them their face. You choose which kind of sound fits in front of each line. It must match what the line does and the feeling in it, as this very person means it: a grump who complains about good news is Annoyed, not Pleased; somebody who jokes about being afraid is Laughing if they are joking and Worried if they mean it. Asking only when the line really asks. When several fit, take the one with the most feeling in it; Telling is for calm, plain lines. The kinds:
{LIST}

Answer with one line for each number and nothing else: number, a space, the kind."""
def items(f):
    d = json.loads(f.read_text()); v = d['voice']; I = []
    if v in OLD: return v, I
    for m, x in d['lines'].items():
        if not m.startswith(FIXED): I += [('lines', m, s, i, t) for s, l in x.items() for i, t in enumerate(l)]
    for k, x in d['own'].items(): I += [('own', f'{k}/{m}', s, i, t) for s, ms in x.items() for m, l in ms.items() if m.startswith(OWN) for i, t in enumerate(l)]
    return v, I
def have(p): return {tuple(json.loads(l)[:3]): json.loads(l)[3] for l in p.read_text().splitlines()} if p.exists() else {}
lock = threading.Lock(); stat = collections.Counter(); usd = [0.0]; t0 = time.time()
def call(p, who, part):
    out, last = [], None
    for n, (k, s, i, t, label) in enumerate(part, 1):
        if label != last: out.append(f'[{label}]'); last = label
        out.append(f'{n}. {t}')
    for tr in range(60):
        try: o, c = trial.ask(SYS, who + '\n\n' + '\n'.join(out), 'haiku'); break
        except Exception as e:
            stat['again'] += 1; lim = re.search(r'limit|429|529|overload', str(e), re.I)
            if stat['again'] % 10 == 1: print(time.strftime('%H:%M:%S'), 'again', str(e)[:160], flush=True)
            time.sleep(120 * random.random() + 30 if lim else 10)
    else: return
    g = {int(m[1]): m[2] for m in re.finditer(r'^\s*(\d+)[.:]?\s+(.+?)\s*$', o, re.M) if m[2] in KINDS and 1 <= int(m[1]) <= len(part)}
    with lock:
        with open(p, 'a') as h: h.writelines(json.dumps([*part[n - 1][:3], k], ensure_ascii=False) + '\n' for n, k in g.items())
        stat['lines'] += len(g); stat['calls'] += 1; usd[0] += c['usd']
        if stat['calls'] % 50 == 0: print(time.strftime('%H:%M:%S'), dict(stat), f'${usd[0]:.2f}', f"{stat['lines'] / (time.time() - t0) * 60:.0f} a minute", flush=True)
NAMES = {}  # the moments of E-0684 more.txt, whose titles are plain keys -> what they are called
for l in (FIN.parent / 'more.txt').read_text().splitlines():
    if l.startswith('## '): g = l[3:].split(' | ')[0]
    elif l and l[0] != '#': k, n = l.split(' | ')[:2]; NAMES[f'{g}/{k}'] = {'check': 'At something in the road, by ', 'leave': 'As the squad leaves: '}.get(g, '') + n
label = lambda m: NAMES.get(m) or m.split(' | ')[0].replace('/', ': ', 1).replace('Torv', 'a friend')
def jobs():
    J = []; only = opt('--voices')
    for f in sorted(FIN.glob('*.json')):
        v, I = items(f)
        if not I or (only and v not in only.split(';')): continue
        p = R / f.name.replace('.json', '.jsonl'); H_ = have(p); T = [(f'{a}/{m}', s, i, t, label(m)) for a, m, s, i, t in I if (f'{a}/{m}', s, i) not in H_]
        who = f"The speaker: {v.replace('thrall: ', 'a thrall, ')}. " + DOC.get(re.sub(r'[^a-z]', '', v.replace('thrall: ', '').lower()), ''); T.sort(key=lambda x: (x[1], x[0], x[2]))
        J += [(p, who, T[n:n + 100]) for n in range(0, len(T), 100)]
    return J
if __name__ == '__main__':
    c = A[1]
    if c == 'run':
        for rnd in range(4):
            J = jobs(); print('round', rnd, 'calls', len(J), 'lines', sum(len(x[2]) for x in J), flush=True)
            if not J: break
            random.Random(rnd).shuffle(J)
            with ThreadPoolExecutor(int(opt('--lanes', 16))) as ex: list(ex.map(lambda x: call(*x), J))
        print('done', dict(stat), f'${usd[0]:.2f}', round(time.time() - t0), 's', 'left', sum(len(x[2]) for x in jobs()))
    if c == 'left': J = jobs(); print(len(J), 'calls', sum(len(x[2]) for x in J), 'lines', 'no text for', [f.stem for f in FIN.glob('*.json') if re.sub(r'[^a-z]', '', json.loads(f.read_text())['voice'].replace('thrall: ', '').lower()) not in DOC])
    if c == 'judge':  # a blind Opus reader over N random answers
        Z = []
        for f in FIN.glob('*.json'):
            v, I = items(f); G = have(R / f.name.replace('.json', '.jsonl')); Z += [(v, m, t, G[f'{a}/{m}', s, i]) for a, m, s, i, t in I if (f'{a}/{m}', s, i) in G]
        Z = random.Random(5).sample(Z, min(int(A[2]), len(Z))); bad = []; 
        def one(a):
            part = Z[a:a + 120]; o, _ = trial.ask(trial.JUDGE, '\n'.join(f"{n}. sound: {k} | [{v}; {m.split('/')[-1]}] {t}" for n, (v, m, t, k) in enumerate(part, 1)), 'opus')
            return [part[int(m[1]) - 1] for m in re.finditer(r'^\s*(\d+)[.:]?\s+wrong', o, re.M | re.I)]
        with ThreadPoolExecutor(4) as ex: bad = [x for l in ex.map(one, range(0, len(Z), 120)) for x in l]
        print('wrong', len(bad), 'of', len(Z)); [print('  ', x[3], '|', x[0], '|', x[1].split('/')[-1][:40], '|', x[2]) for x in bad[:20]]; print(collections.Counter(z[3] for z in Z).most_common())
    if c == 'final':
        (H / 'final').mkdir(exist_ok=True); n = 0
        for f in sorted(FIN.glob('*.json')):
            v, I = items(f); G = have(R / f.name.replace('.json', '.jsonl')); D = {}
            for a, m, s, i, t in I: D.setdefault(f'{a}/{m}', {}).setdefault(s, []).append(G.get((f'{a}/{m}', s, i))); n += 1
            if D and G: (H / 'final' / f.name).write_text(json.dumps(D, ensure_ascii=False, separators=(',', ':')))
        print(n, 'lines')
