"""The ten new mercs of point 3942, written out by the table's own briefs; nothing goes into the unit table before the designer's yes.
  python3 -B new10.py rows | splash | poses | show     -> new10/rows.json, splash.json, poses.json
  ... then, on the designer's yes: install (into the unit tables, once) | prompts (the splashes, ready to draw in E-0710)"""
import sys, os, json, glob, re, importlib.util, concurrent.futures as cf; STEP = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(f'{H}/../E-0{n}-*')[0]; O = H + '/new10/'
J = lambda f: json.load(open(f)); dump = lambda o, f: json.dump(o, open(O + f, 'w'), indent=1, ensure_ascii=False)
BODY = {l.split('|')[1].strip(' *`').split('*')[0].lower(): l.split('|')[-2].strip().strip('"') for l in open(H + '/../../docs/design/body-types.md') if l.startswith('| **')}
KEY = {'bara': 'muscular'}; W = {}
for g, part in zip(('woman', 'man'), re.split(r'^## Men$', open(H + '/../../docs/design/body-types.md').read(), flags=re.M)):
    for m in re.finditer(r'^\| \*\*(\w+)\*\*(?: \(`(\w+)`\))? \|.*\| "(.*)" \|$', part, re.M): W[g, (m.group(2) or m.group(1)).lower()] = m.group(3)
PLAN = []
for l in open(H + '/new10.md'):
    c = [x.strip() for x in l.strip().strip('|').split('|')]
    if len(c) == 6 and c[0].isdigit(): s = c[1].split(' ')[0]; t, g = s.split('/'); f = f'{X(564)}/tables/{t}/rows/{g}.json'; q = J(f); PLAN.append(dict(id=f"{s}-{max(int(x['id'].rsplit('-', 1)[1]) for x in q) + 1}", t=t, g=g, name=c[2], family=c[3], body=c[4], concept=c[5], mates=q))
def load(name, f, *argv):
    a = sys.argv; sys.argv = ['x', *argv]; s = importlib.util.spec_from_file_location(name, f); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); sys.argv = a; return m
if STEP == 'rows':
    U = load('ut', X(564) + '/unit_table.py', 'none', 'dragonkin-man'); P = U.P; SYS = U.system('merc')
    near = lambda x, t: sorted((round(P.dist(x['palette'], y['palette'])), y['name']) for f in glob.glob(f'{X(564)}/tables/{t}/rows/*.json') for y in J(f) if y['kind'] == 'merc')[:3]
    def go(G):
        L = [p for p in PLAN if p['t'].endswith('-' + G)]; F = {p['id']: [k for k in p['mates'][0] if k not in ('kind', 'group', 'job', 'poses', 'lowerGarment')] for p in L}; done = {}; bad = {}
        base = f'THIS JOB. {len(L)} new people join the finished table, all grown {"men" if G == "man" else "women"}, each beside the finished looks of the same job. The designer chose who they are: "plan" is settled, keep the name, the archetype family, the body, the outfit and every thing it names. Everyone must be very attractive at first sight: a striking adult face, an outfit that flatters the body. Be nobody\'s twin: another face, silhouette, outfit and scheme than their group and than each other. "bodyText" opens with the body\'s own words, copied whole, then skin, fur or scales. ' + ('"bulge" is "none" for all. ' if G == 'man' else '') + 'No pose, no place, no scenery.\n\n' + '\n\n'.join(f"PLAN {json.dumps({k: p[k] for k in ('id', 'name', 'family', 'body', 'concept')}, ensure_ascii=False)}\nBODY WORDS: {W[G, p['body']]}\nTHE GROUP\n" + '\n'.join(json.dumps({k: v for k, v in m.items() if k not in ('group', 'poses')}, ensure_ascii=False) for m in p['mates']) for p in L)
        def ask(msg, n):
            for x in P.lastjson(P.ask(SYS, msg, effort='medium', writes=False)[0], n):
                p = next(p for p in L if p['id'] == x['id']); i = p['id']; b = [f'missing {k}' for k in F[i] if k not in x]
                if not b:
                    b += ['the body words come first in bodyText, whole'] * (not x['bodyText'].lower().startswith(W[G, p['body']].lower()[:40])) + ['palette: three [name, "#rrggbb"]'] * (len(x['palette']) != 3) + ['heightCm is a number'] * (not isinstance(x['heightCm'], int)) + ['keep the body'] * (x['body'] != p['body']) + ['keep the family'] * (x['archetypeFamily'] != p['family'])
                    if not b and near(x, p['t'])[0][0] < 35: b.append(f'the colours are too close to {near(x, p["t"])[0][1]}: another scheme')
                (bad if b else done)[i] = (b, x) if b else {'kind': 'merc', 'group': p['g'], 'job': p['mates'][0]['job'], **{k: x[k] for k in F[i]}, 'id': i.split('/')[1]}
                if not b: bad.pop(i, None)
        P.tries(lambda: ask(base + '\n\nReply with one JSON object per PLAN, in this order, each on ONE line, "id" whole as in the plan, with exactly these fields: ' + ' // '.join(f"{i}: {', '.join(f)}" for i, f in F.items()), len(L)), 'rows ' + G)
        for _ in range(3):
            if bad: P.tries(lambda: ask(base + '\n\nANSWERED ALREADY; only these broke a rule:\n' + '\n'.join(f"{json.dumps(x, ensure_ascii=False)} RULE: {'; '.join(b)}" for b, x in bad.values()) + f'\n\nReply only with these {len(bad)}, whole and mended, each on ONE line.', len(bad)), f'mend {G} {[b for b, _ in bad.values()]}')
        print('LEFT', {i: b for i, (b, _) in bad.items()}); return done
    with cf.ThreadPoolExecutor(2) as ex: R = {k: v for d in ex.map(go, ('man', 'woman')) for k, v in d.items()}
    dump({p['id']: R[p['id']] for p in PLAN if p['id'] in R}, 'rows.json'); [print('\n' + i, x['name'], x['heightCm'], '|', x['twist'], '\n  ', x['face'], '\n  ', x['clothes'], '\n  ', x['kit'], '|', x['work'], '|', [a for a, _ in x['palette']]) for i, x in R.items()]
if STEP == 'splash':
    R = J(O + 'rows.json'); S = {}; w = {p['id']: load('w' + p['t'].replace('-', ''), X(620) + '/write.py', p['t'], 'merc') for p in PLAN}
    def one(p):      # five at a time: the second five see what the first drew
        r = {**R[p['id']], 'body': R[p['id']]['bodyText']}; m = w[p['id']]
        S[p['id']] = m.run([r], m.told(m.lines()) + ('\n\nOther new people drawn beside this one; other pictures than theirs:\n' + '\n'.join(f"- {y['plan']} ({y['shape']}). {y['place']}" for y in S.values()) if S else ''), p['id'])[0]
    with cf.ThreadPoolExecutor(5) as ex: list(ex.map(one, PLAN[::2])); list(ex.map(one, PLAN[1::2]))
    dump({p['id']: S[p['id']] for p in PLAN}, 'splash.json'); [print(R[i]['name'], '|', x['kind'], x['shape'], '|', x['pose'], '|', x['place'], '|', x['faces']) for i, x in S.items()]
if STEP == 'poses':
    t = load('t646', X(646) + '/table.py', 'none'); R, S = J(O + 'rows.json'), J(O + 'splash.json')
    for i in R: a, b = t.table(i.split('/')[0]); a[i.split('/')[1]] = R[i]; b[i.split('/')[1]] = S[i]
    def one(s):
        c = t.ask(t.HEAD + t.read('concept.md') + t.ideas([s]), [t.row(s)], [s], t.C, 'ideas ' + s); return c[0], t.ask(t.HEAD + t.read('art.md') + '\n\n' + t.PS.PART, [t.row(s, ideas={k: c[0][k] for k in t.C})], [s], t.F, 'lines ' + s)[0]
    with cf.ThreadPoolExecutor(5) as ex: Q = dict(zip(R, ex.map(one, R)))
    dump({i: {'concept': c, 'art': a} for i, (c, a) in Q.items()}, 'poses.json')
if STEP in ('poses', 'show'):
    R, Q = J(O + 'rows.json'), J(O + 'poses.json')
    for i, q in Q.items(): a = q['art']; print(f"\n## {R[i]['name']}"); [print(f'  {k}: {a[k]}') for k in ('idle', 'sad', 'leisure', 'rest', 'talk', 'angry', 'surprised', 'celebrate', 'a', 'b', 'other', 'windup', 'attack')]; print('  ', json.dumps(a['sounds'], ensure_ascii=False))

def keep(o, f, raw): i = re.match(r'[\[{]\n( *)', raw); open(f, 'w').write(json.dumps(o, indent=len(i.group(1)) if i else None, ensure_ascii=False) + ('\n' if raw.endswith('\n') else ''))
if STEP == 'install':
    R, S, Q = J(O + 'rows.json'), J(O + 'splash.json'), J(O + 'poses.json')
    for i in R:
        t, r = i.split('/'); g, before = r.rsplit('-', 1)[0], f"{r.rsplit('-', 1)[0]}-{int(r.rsplit('-', 1)[1]) - 1}"
        f = f'{X(564)}/tables/{t}/rows/{g}.json'; raw = open(f).read(); q = json.loads(raw); assert r not in {y['id'] for y in q}, i; q.append(R[i]); keep(q, f, raw)
        for f in glob.glob(f'{X(620)}/{t}-merc/batches/*.json') + (glob.glob(X(614) + '/batches/*.json') if t == 'wolfkin-man' else []):
            raw = open(f).read(); q = json.loads(raw); k = next((y for y in q if y['id'] == before), None)
            if k: q.append({**{a: ('' if isinstance(v, str) else []) for a, v in k.items() if a not in S[i]}, **S[i], 'id': r}); keep(q, f, raw); break
        else: raise SystemExit('no splash file ' + i)
        f = f'{X(646)}/table/{t}.json'; raw = open(f).read(); q = json.loads(raw); k = next(n for n, y in enumerate(q) if y['id'] == before); a = dict(Q[i]['art']); snd = a.pop('sounds'); c = dict(Q[i]['concept']); c.pop('id', 0); a.pop('id', 0)
        assert set(q[k]['art']) == set(a) and set(q[k]['concept']) == set(c), (i, set(q[k]['art']) ^ set(a), set(q[k]['concept']) ^ set(c)); q.insert(k + 1, {'id': r, 'concept': c, 'art': a, 'sounds': snd}); keep(q, f, raw); print('in', i)
if STEP == 'prompts':
    E = X(710); ids = list(J(O + 'rows.json')); R, S = J(O + 'rows.json'), J(O + 'splash.json'); nm = [i.replace('/', '~') for i in ids]
    K = load('sp7', X(707) + '/splash.py', 'none'); K.H = E; K.mod = lambda t: load('w_' + t.replace('-', '_'), X(620) + '/write.py', t, 'merc'); hide = lambda x: {k: v.replace('leather', 'hide') if isinstance(v, str) else v for k, v in x.items()}
    for i in ids:
        g = i.split('/')[0].split('-')[1]; f0 = K.mod
        def mod(t, g=g): m = f0(t); m.M.BODY.update({{'muscular': 'bara'}.get(b, b): w for (h, b), w in W.items() if h == g}); return m
        K.mod = mod; K.ROW = {i: {**R[i], 'id': i}}; K.PICK = [i]; K.OUT = E + '/raw/lines/one-new10.json'; json.dump([{'res': '', 'ears': '', **hide(S[i]), 'id': i}], open(K.OUT, 'w'), ensure_ascii=False); K.prompts(); K.mod = f0
    A = J(E + '/art-table.json'); A['part'] = {'ids': nm + ['sheet-' + n for n in nm], 'point': 3949, 'words': 'go ahead and generate everything then show me'}; json.dump(A, open(E + '/art-table.json', 'w'), indent=1, ensure_ascii=False); open(E + '/raw/new10.txt', 'w').write('\n'.join(nm) + '\n')
if STEP == 'sheets':     # after the splashes: the sheet's prompt and its two inputs for each, then draw.sh, five at once
    import shutil, subprocess, threading; E = X(710); T = load('t646', X(646) + '/table.py', 'none'); T.S.PICS = [E + '/raw/in/src']; T.S.HERE = E + '/raw/cut'; LK = threading.Lock(); os.makedirs(E + '/raw/cut/raw/inputs', exist_ok=True)
    ids = sys.argv[2:] or list(J(O + 'rows.json')); A = {i: next(x['art'] for x in J(f"{X(646)}/table/{i.split('/')[0]}.json") if x['id'] == i.split('/')[1]) for i in ids}
    def one(i):
        n = i.replace('/', '~'); src = f'{E}/raw/in/src/{i}.png'
        with LK: os.makedirs(os.path.dirname(src), exist_ok=True); shutil.copy(f'{E}/raw/pics/{n}.png', src); T.S.cut(i); shutil.move(f"{E}/raw/cut/raw/inputs/{i.replace('/', '--')}.png", f'{E}/raw/in/{n}.png'); os.remove(src); open(f'{E}/prompts/sheet-{n}.txt', 'w').write(T.text({'id': i, **A[i]}))
        if 'dry' not in os.environ: print(subprocess.run(['nice', './draw.sh', 'sheet-' + n, 'raw/in/template.png', f'raw/in/{n}.png'], cwd=E, capture_output=True, text=True).stdout.strip(), flush=True)
    with cf.ThreadPoolExecutor(5) as ex: list(ex.map(one, ids))
if STEP == 'people':     # E-0738's add.sh needs them in the sprite pass's list; only ours go in (people.py would read the whole cast anew, other runs use the file)
    f = X(737) + '/raw/people.json'; L = J(f); n = len(L); R = J(O + 'rows.json')
    for i in sys.argv[2:] or list(R):
        s = os.path.realpath(f"{X(710)}/raw/pics/sheet-{i.replace('/', '~')}.png"); assert os.path.exists(s), s; q = next(x['art'] for x in J(f"{X(646)}/table/{i.split('/')[0]}.json") if x['id'] == i.split('/')[1])
        L[i] = dict(name=R[i]['name'], kit=R[i]['kit'], heightCm=float(R[i]['heightCm']), art={k: q[k] for k in ('idle', 'sad', 'leisure', 'rest', 'surprised', 'angry', 'talk', 'celebrate', 'a', 'b', 'windup', 'attack', 'carry', 'other') if q.get(k)}, sheet=s, old=False)
    json.dump(L, open(f + '.new', 'w')); os.replace(f + '.new', f); print(n, '->', len(L), 'people')
