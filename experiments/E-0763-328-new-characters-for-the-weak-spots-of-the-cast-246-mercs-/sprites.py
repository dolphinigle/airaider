"""The sprite lines of the 325, by the briefs, pools and readers of E-0646 (mercs) and E-0707 (combat thralls), after join.py install.
  export RUN=1;  python3 -B sprites.py concept [N]        eleven ideas each -> sprites/concept/TABLE-n.json
  python3 -B sprites.py read|fix [N] TABLE-REGEX ROUND    doubles in the whole game (code), a pose over the whole table, sense -> sprites/read/; new ideas -> sprites/fix/
  python3 -B sprites.py art [N]                           the painter's lines and the sounds -> sprites/art/
  python3 -B sprites.py final | install                   the rules by code; into E-0646 table/ (mercs) and E-0707 sprites/art/ (thralls), once"""
import sys, os, glob, json, collections, random
ME = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(f'{ME}/../E-0{n}-*')[0]; A = sys.argv; sys.argv = A[:1]
f = X(707) + '/sprites.py'; src = open(f).read(); a = "glob.glob('/mnt/work/airaider/1/experiments/E-0646-*')[0]"; assert src.count(a) == 1
M = type(sys)('e0707'); M.__file__ = f; sys.modules['e0707'] = M; exec(compile(src.replace(a, repr(os.path.realpath(X(646)))), f, 'exec'), M.__dict__); T, C, J, P = M.T, M.C, M.J, M.P
O7 = M.O; whole = M.table; M.O = ME + '/sprites'; OURS = {f'{os.path.basename(f)[:-5]}/{i}' for f in glob.glob(ME + '/rows/*-*.json') for i in J(f)}; assert len(OURS) == 325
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
if __name__ == '__main__':
    c = A[1]; N = int(A[2]) if len(A) > 2 else 6; rx = A[3] if len(A) > 3 else ''; rd = A[4] if len(A) > 4 else '1'
    if c in ('concept', 'art'): write(c, N)
    elif c == 'read': M.read(N, rx, rd)
    elif c == 'fix': M.fix(N, rx, rd)
