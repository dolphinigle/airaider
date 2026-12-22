"""E-0621: the look-alike read ACROSS races. Each table was read on its own; here all nine races of one gender are read together, job by job (all the greatsword men side by side), mercs and thralls apart. The two approved tables (wolfkin men, elf women) are shown but never named.
  python3 cross.py read N        -> cross-N.json {TABLE-KIND: {id: note}}
  python3 cross.py redo N        -> E-0620/TABLE-KIND/notes-cross-N.json, rewritten by write.py redo, four tables at once"""
import collections, concurrent.futures as cf, glob, json, os, re, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); W = glob.glob(H + '/../E-0620-*')[0]; E = glob.glob(H + '/../E-0564-*')[0]
RACES = 'wolfkin elf orc catkin dragonkin easterner northerner southerner westerner'.split(); DONE = {'wolfkin-man', 'elf-woman'}
def where(t, k): return glob.glob(H + ('/../E-0614-*' if k == 'merc' else '/../E-0619-*'))[0] if t == 'wolfkin-man' else f'{W}/{t}-{k}'
def rows(t): return {x['id']: x for f in glob.glob(f'{E}/tables/{t}/rows/*.json') for x in json.load(open(f))}
def lines(t, k): return {x['id']: x for f in sorted(glob.glob(where(t, k) + '/batches/*.json')) for x in json.load(open(f))}
def read(n):
    sys.argv = ['x', 'orc-man', 'merc']; sys.path.insert(0, W); import write as w; P = w.P; jobs = []
    for g in ('man', 'woman'):
        for k in ('merc', 'thrall'):
            B = collections.defaultdict(list)
            for r in RACES:
                t = f'{r}-{g}'; R = rows(t)
                for i, x in lines(t, k).items(): B[R[i]['group']].append(f"{r}/{i}{' (keep)' if t in DONE else ''} | {x['kind']}, {x['shape']} | {x['pose']} | {x['place']}")
            c = []
            for b in sorted(B):
                c.append(b)
                if sum(len(B[q]) for q in c) > 110: jobs.append((g, k, c, B)); c = []
            if c: jobs.append((g, k, c, B))
    def one(j):
        g, k, c, B = j; who = ('men' if g == 'man' else 'women') + (' thralls' if k == 'thrall' else ' mercenaries')
        s = f'''These are the pose lines of splash pictures of {who} in one game, of nine races, job by job. Every race has several people of each job, so the same trade, weapon and tool come back many times, and that is fine. Find only the true twins: two pictures that show the same instant of the same action in the same body shape with the same feel, so that with the race changed they would be the same picture. Two smiths striking an anvil are not twins; two smiths both holding a glowing blade up to one eye with a wink are. Being strict here costs good pictures, so name a twin only when you are sure. Keep the one that is best told, always the one marked (keep), and name the other to be rewritten.
Reply with one JSON object per picture to rewrite, each on one line: {{"id": "race/id", "like": "race/id", "why": what is the same, under 14 words}}. If there are none, reply NONE.'''
        m = '\n\n'.join(f'JOB {b}\n' + '\n'.join(B[b]) for b in c); ids = set(re.findall(r'^(\w+/\S+)', m, re.M)); keep = set(re.findall(r'^(\w+/\S+) \(keep\)', m, re.M))
        def go():
            t = P.ask(s, m, effort='low', writes=False)[0]; r = [json.loads(q.rstrip(',')) for q in re.findall(r'^\s*(\{.*\},?)\s*$', t, re.M)]; assert (r or 'NONE' in t) and all(a['id'] in ids and a['like'] in ids for a in r), t[:200]; return r
        return [(g, k, a) for a in P.tries(go, f'{g} {k} {c[0]}..') if a['id'] not in keep]
    with cf.ThreadPoolExecutor(8) as e: A = [a for r in e.map(one, jobs) for a in r]
    out = collections.defaultdict(dict); L = {}
    for g, k, a in A:
        r, i = a['id'].split('/'); q, j = a['like'].split('/'); T = lines(f'{q}-{g}', k); out[f'{r}-{g}-{k}'][i] = f"The {q} table already has it: \"{T[j]['pose']}\" ({a['why']})."
    json.dump(out, open(f'{H}/cross-{n}.json', 'w'), indent=1, ensure_ascii=False); print({t: len(v) for t, v in out.items()}, sum(map(len, out.values())))
def redo(n):
    A = json.load(open(f'{H}/cross-{n}.json'))
    def one(t):
        d, k = t.rsplit('-', 1); json.dump(A[t], open(f'{W}/{t}/notes-cross-{n}.json', 'w'), indent=1, ensure_ascii=False)
        p = subprocess.run(['python3', '-B', 'write.py', d, k, 'redo', f'notes-cross-{n}.json'], cwd=W, capture_output=True, text=True); open(f'{H}/raw/cross-{n}-{t}.log', 'w').write(p.stdout + p.stderr); return t, p.returncode
    with cf.ThreadPoolExecutor(8) as e: print([r for r in e.map(one, A)])
if __name__ == '__main__': {'read': read, 'redo': redo}[sys.argv[1]](sys.argv[2])
