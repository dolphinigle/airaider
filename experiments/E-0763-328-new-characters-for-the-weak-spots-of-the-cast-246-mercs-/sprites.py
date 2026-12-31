"""The sprite lines of the 325, by the briefs, pools and readers of E-0646 (mercs) and E-0707 (combat thralls), after join.py install.
  export RUN=1;  python3 -B sprites.py concept [N]        eleven ideas each -> sprites/concept/TABLE-n.json
  python3 -B sprites.py read|fix [N] TABLE-REGEX ROUND    doubles in the whole game (code), a pose over the whole table, sense -> sprites/read/; new ideas -> sprites/fix/
  python3 -B sprites.py art [N]                           the painter's lines and the sounds -> sprites/art/
  python3 -B sprites.py final | install                   the rules by code; into E-0646 table/ (mercs) and E-0707 sprites/art/ (thralls), once"""
import sys, os, glob, json, collections, random
ME = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(f'{ME}/../E-0{n}-*')[0]; A = sys.argv; sys.argv = A[:1]
f = X(707) + '/sprites.py'; src = open(f).read(); a = "glob.glob('/mnt/work/airaider/1/experiments/E-0646-*')[0]"; assert src.count(a) == 1
M = type(sys)('e0707'); M.__file__ = f; sys.modules['e0707'] = M; exec(compile(src.replace(a, repr(os.path.realpath(X(646)))), f, 'exec'), M.__dict__); T, C, J, P = M.T, M.C, M.J, M.P
O7 = M.O; whole = M.table; M.O = ME + '/sprites'; BULGE = {x['id'] for x in J(X(769) + '/picks.json')}; OURS = {f'{os.path.basename(f)[:-5]}/{i}' for f in glob.glob(ME + '/rows/*-*.json') for i in J(f)}; assert len(OURS) == 325
old = M._con
def concepts():
    K = old(); K.update({x['id']: x for f in sorted(glob.glob(O7 + '/concept/*.json')) + sorted(glob.glob(O7 + '/fix/*.json')) + sorted(glob.glob(M.O + '/concept/*.json')) + sorted(glob.glob(M.O + '/fix/*.json')) for x in J(f)}); K = {i: x for i, x in K.items() if i.split('/')[1] in whole(i.split('/')[0])[0]}; return K
M.concepts = T.concepts = concepts
whole.cache_clear(); W = {t: whole(t) for t in T.TABLES}; [y.setdefault('res', '') for _, l in W.values() for y in l.values()]; M.table = T.table = lambda t: W[t]
_fam = M.fam
def FAM(r):     # E-0646's own for the free ones: E-0707's knows combat thralls only
    if r['kind'] == 'thrall': return _fam(r)
    g = r['group']; return ['Long weapons'] if g == 'polearm' else ['Claws, fists and odd things'] if g in ('unarmed', 'melee-natural-or-beast', 'melee-unorthodox') else {'Magic': ['Magic'], 'Spirit': ['Magic', 'Claws, fists and odd things'], 'Ranged': ['Shots and throws'], 'Melee': ['Blades, axes and hammers'], '': ['Claws, fists and odd things']}[T.skill(r)]
T.FAM = FAM
M.new = lambda t: tuple({i: x for i, x in d.items() if f'{t}/{i}' in OURS} for d in W[t]); M.isnew = lambda s: s in OURS
b = 'These are captives who fight for a crowd. What binds them'; assert b in M.CHAIN; M.CHAIN = M.CHAIN.replace(b, 'Whoever has something under "restraints" is a captive who fights for a crowd; the others are free mercenaries. What binds a captive')
def write(which, N):
    L = []
    for t in T.TABLES:
        for k in ('merc', 'thrall'):
            I = [f'{t}/{i}' for i, x in M.new(t)[0].items() if x['kind'] == k]; random.Random('sprites' + t).shuffle(I); z = 10 if which == 'concept' else 5; m = -(-len(I) // z); L += [(f'{M.O}/{which}/{t}-{k}-{j}.json', I[j::m]) for j in range(m)]
    L = [z for z in L if not os.path.exists(z[0])]; print(sum(len(b) for _, b in L), 'people,', len(L), 'batches', flush=True)
    def one(z):
        try: M.put(T.write(which, z[1], os.path.basename(z[0])), z[0])
        except SystemExit as e: print('GAVE UP', z[0], e, flush=True)
    with M.cf.ThreadPoolExecutor(N) as ex: list(ex.map(one, L))
    print('END', sum(os.path.exists(f) for f, _ in L), 'of', len(L))
def art():
    A = {x['id']: x for f in sorted(glob.glob(M.O + '/art/*.json')) for x in J(f)}; m = M.O + '/mend.json'
    for i, d in (J(m) if os.path.exists(m) else {}).items(): A[i].update(d)
    return A
def final():
    import re; F = M.byfile('final'); X = art(); B = collections.defaultdict(list); print(len(X), 'missing', sorted(OURS - set(X)))
    for s, x in X.items():
        w = '-woman/' in s; o = x['other']; L = ' '.join(str(x[f]) for f in T.F)
        if o and (F.M if w else F.W).search(o): B['gender'].append((s, o))
        if o and not F.both(x): B['other not in both'].append((s, o, x['a'], x['b']))
        if not o and F.SOMEONE.search(x['a'] + ' ' + x['b']): B['other empty'].append((s, x['a'], x['b']))
        for f in T.F:
            if F.SIM.search(str(x[f])) or T.YOUNG.search(str(x[f])): B['young'].append((s, f, x[f]))
            for m in re.findall(r'(?i)\b(blood|bleed\w*|naked|nude|cross|crucifix|altar|cub|kitten|pup\w*|foal|lamb|fawn|chick|duckling|slave|chapel|church|nipple|breast|cleavage|crotch|rides?|riding|saddle\w*)\b', str(x[f])): B['word ' + m.lower()].append((s, f, x[f]))
        if b := T.check(x, T.F): B['form'].append((s, b))
    for k, v in B.items(): print('##', k, len(v), *v[:20], sep='\n   ')
def install():
    from broken_out import put; X_ = art(); K = concepts(); n = [0, 0]; SOUND = X(758) + '/sounds/people.json'; raw = open(SOUND).read(); Z = json.loads(raw); assert not OURS & set(Z), 'in already'
    C46 = f'{X(646)}/concept/new/E-0763.json'; A46 = f'{X(646)}/art/new/E-0763.json'; mercs = [i for i in sorted(OURS) if '/thrall-' not in i]; thr = [i for i in sorted(OURS) if '/thrall-' in i]; bare = lambda i: {k: v for k, v in X_[i].items() if k != 'sounds'}
    M.put([K[i] for i in mercs], C46); M.put([X_[i] for i in mercs], A46); M.put([K[i] for i in thr], O7 + '/concept/E-0763.json'); M.put([bare(i) for i in thr], O7 + '/art/E-0763.json')
    for t in T.TABLES:
        f = f'{X(646)}/table/{t}.json'; r = open(f).read(); q = json.loads(r); have = {y['id'] for y in q}
        for i in mercs:
            if i.startswith(t + '/'): b = i.split('/')[1]; assert b not in have; q.append({'id': b, 'concept': {c: K[i][c] for c in T.C}, 'art': {k: X_[i][k] for k in T.F}, 'sounds': X_[i]['sounds']}); n[0] += 1
        put(f, q, r)
    ks = {'attack', 'work', 'work loud', 'work beside', 'leisure'}
    for i in sorted(OURS): assert ks <= set(X_[i]['sounds']), (i, X_[i]['sounds']); Z[i] = {k: X_[i]['sounds'][k] for k in ('attack', 'work', 'work loud', 'work beside', 'leisure')}
    Z = dict(sorted(Z.items())); open(SOUND, 'w').write('{\n' + ',\n'.join(json.dumps(k, ensure_ascii=False) + ': ' + json.dumps(v, ensure_ascii=False) for k, v in Z.items()) + '\n}' + ('\n' if raw.endswith('\n') else '')); print(n[0], 'mercs,', len(thr), 'thralls;', len(Z), 'people have sounds')
def text(x):     # E-0707 sprites_sheets.py text(): nothing in the hands of the bare fighters, fairies are grown
    import re; s = x['id']; x = {**x, 'who': re.sub(r'^(?:an?|the) ', '', x['who'].strip(), flags=re.I)}; t = T.text(x); g = T.get(s)[0]['group'].replace('thrall-', '')
    if g in ('unarmed', 'natural-weapons', 'melee-natural-or-beast'): t, n = re.subn(r' In the wind-up and in the attack alike: [^\n]*', '', t); assert n == 1, s
    if re.search(r'(?i)\bfair(?:y|ies)\b(?! light)', ' '.join(str(x[f]) for f in T.F)): k = 'In every picture the face, the size'; assert t.count(k) == 1, s; t = t.replace(k, 'Every fairy is a tiny grown adult with a mature face. ' + k)
    return t
def sheets():
    """prompts/sheet-TABLE~ID.txt and raw/in/TABLE~ID.png (the splash's painted panel) for everybody -> raw/sheets.txt, in a mixed order; then ./sheets.sh"""
    import shutil; X_ = art(); I = ME + '/raw/in'; os.makedirs(I, exist_ok=True); shutil.copy('/mnt/work/airaider-splash/pages/pose10/in/template.png', I + '/template.png'); T.S.PICS = [I + '/src']; T.S.HERE = ME + '/raw/sp'; os.makedirs(ME + '/raw/sp/raw/inputs', exist_ok=True); L = []
    for s in sorted(OURS):
        n = s.replace('/', '~'); d = f'{I}/src/{s}.png'; os.makedirs(os.path.dirname(d), exist_ok=True); p = next(p for p in (f'{X(769)}/raw/pics/{n}.png' if s in BULGE else '', f'{ME}/raw/pics/{n}.png') if p and os.path.exists(p)); shutil.copy(p, d)
        T.S.cut(s); os.replace(f"{ME}/raw/sp/raw/inputs/{s.replace('/', '--')}.png", f'{I}/{n}.png'); os.remove(d); open(f'{ME}/prompts/sheet-{n}.txt', 'w').write(text(X_[s])); L.append(n)
    random.Random(4047).shuffle(L); open(ME + '/raw/sheets.txt', 'w').write('\n'.join(L) + '\n'); print(len(L), 'sheets ready')
if __name__ == '__main__':
    c = A[1]; N = int(A[2]) if len(A) > 2 else 6; rx = A[3] if len(A) > 3 else ''; rd = A[4] if len(A) > 4 else '1'
    if c in ('concept', 'art'): write(c, N)
    elif c == 'read': M.read(N, rx, rd)
    elif c == 'fix': M.fix(N, rx, rd)
    elif c == 'final': final()
    elif c == 'install': install()
    elif c == 'sheets': sheets()
