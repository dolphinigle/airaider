"""E-0654: the pilot of 20 from the finished concept table: tables 2 to 4 and the pictures by E-0653's way, in pilot/ (its briefs stay its own).
  python3 -B twenty.py pick | splash | sprite | art | check | splashes | sheets | draw splash|sheet N [names]"""
import glob, json, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(HERE + '/../E-0653-*')[0]); import enemy as E
OLD, W = E.HERE, '/mnt/work/airaider-splash/pages/enemy2'; E.read = lambda f: open(f'{OLD}/{f}').read(); E.X = lambda n: glob.glob(f'{OLD}/../E-0{n}-*')[0]; PD = os.environ.get('PILOT', 'pilot'); W += PD[5:]; E.HERE = f'{HERE}/{PD}'; E.W = W   # PILOT=pilot-dead: the undead drawn again
for d in ('/table', '/prompts'): os.makedirs(E.HERE + d, exist_ok=True)
for d in ('/in', '/out'): os.makedirs(W + d, exist_ok=True)
ARCHN = {E.slug(a): a for v in E.ARCH.values() for a, _ in v}
def row(i, x): a, r, v = x['id'].rsplit('-', 2); return {'id': f"{i}-{x['id']}", 'faction': next(t['name'] for t in E.DATA if t['id'] == i), 'archetype': ARCHN[a], 'rank': r, **{k: v for k, v in x.items() if k != 'id'}}
def pick():
    """at random: twenty factions, one enemy each, every rank and class, no role twice"""
    T = {t['id']: E.J(f"{HERE}/table/{t['id']}.json") for t in E.DATA}; r = random.Random(2276); P = [row(i, x) for i, R in T.items() for x in R]; CL = {a: c for c, v in E.ARCH.items() for a, _ in v}
    while True:
        r.shuffle(P); o, f, a = [], set(), set()
        for x in P:
            if x['faction'] not in f and x['archetype'] not in a: o.append(x); f.add(x['faction']); a.add(x['archetype'])
        c = E.collections.Counter(x['rank'] for x in o)
        if len(o) == 20 and min(c['normal'], c['elite'], c['boss']) >= 6: break
    json.dump(o, open(E.HERE + '/table/concept.json', 'w'), indent=1, ensure_ascii=False); [print(x['id'], '|', x['who']) for x in o]
if __name__ == '__main__':
    a = sys.argv[1]
    if a == 'draw':   # tables.md "Before anything is drawn": the gate, for every picture of this run
        import subprocess; N = sys.argv[4:] or [k for k in json.load(open(f'{W}/{sys.argv[2]}.json')) if not os.path.exists(f'{W}/out/{k}.png')]
        from concurrent.futures import ThreadPoolExecutor
        with ThreadPoolExecutor(4) as ex: list(ex.map(lambda k: subprocess.run(['node', HERE + '/../../tools/art-gate.mjs', HERE, k.split('-', 1)[1]], check=True), N))   # one refused stops the run
    pick() if a == 'pick' else E.draw(sys.argv[2], int(sys.argv[3]), *sys.argv[4:]) if a == 'draw' else {'splash': E.splash, 'sprite': E.sprite, 'art': E.art, 'check': E.check, 'splashes': E.splashes, 'sheets': E.sheets, 'template': lambda: print(E.template())}[a]()
