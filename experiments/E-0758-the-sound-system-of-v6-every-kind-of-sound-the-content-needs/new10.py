"""The ten new mercs of point 3942, written out by the table's own briefs; nothing goes into the unit table before the designer's yes.
  python3 -B new10.py rows | splash | poses | show     -> new10/rows.json, splash.json, poses.json"""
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
