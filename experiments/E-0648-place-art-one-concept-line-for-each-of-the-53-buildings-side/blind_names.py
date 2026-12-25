"""Two blind reads of tiers.txt by Haiku: which building is this name (shuffled), and which order do six names climb in. python3 blind_names.py which|order [seed]"""
import json, os, random, re, shutil, subprocess, sys, tempfile, pathlib
from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).resolve().parent
def load(f=H/'tiers.txt'):
    B, k = [], None
    for l in pathlib.Path(f).read_text().splitlines():
        if l.startswith('== '): k = l[3:]
        elif l.startswith('= '): now, what, where, front, bg = [x.strip() for x in l[2:].split('|')]; now, _, name = now.partition(' > '); B.append(dict(kind=k, now=now, name=name.replace(' / ', ', then '), names=name.split(' / '), what=what, where=where, front=front, bg=bg, t=[]))
        elif re.match('[1-6] ', l): B[-1]['t'].append(tuple(x.strip() for x in l[2:].split(' | ')))
    return B
def ask(q):
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    r = subprocess.run([shutil.which('claude'), '-p', '--model', 'haiku', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=q, capture_output=True, text=True, timeout=280, env=env, cwd=tempfile.gettempdir()).stdout
    return json.loads(r[r.index('{'):r.rindex('}')+1])
if __name__ == '__main__':
    B = load(*sys.argv[3:4]); R = random.Random(int((sys.argv+['', '1'])[2] or 1)); mode = sys.argv[1]
    if mode == 'which':
        L = [(i, n) for i, b in enumerate(B) for n, _ in b['t'][1:]]; R.shuffle(L); parts = [L[i::4] for i in range(4)]
        head = 'A fantasy mercenary fort has these buildings:\n'+'\n'.join(f"{i+1}. {b['t'][0][0]}: {b['what']}" for i, b in enumerate(B))+'\n\nWhen a building is upgraded it gets a new name. For each name below say which building it is. Answer only with JSON: {"name": building number, ...}\n\n'
        with ThreadPoolExecutor(4) as ex: A = list(ex.map(lambda p: ask(head+'\n'.join(n for _, n in p)), parts))
        got = {k: v for a in A for k, v in a.items()}; bad = [(n, B[i]['t'][0][0], B[int(got[n])-1]['t'][0][0] if n in got else None) for i, n in L if str(got.get(n)) != str(i+1)]
        print(len(L)-len(bad), 'of', len(L)); [print('  ', *x, sep=' | ') for x in bad]
    else:
        S = [(i, R.sample([n for n, _ in b['t']], 6)) for i, b in enumerate(B)]; parts = [S[i::4] for i in range(4)]
        head = 'In a fantasy game each building is upgraded five times and gets a new name each time. The style goes: 1 humble wooden start, 2 simple and sturdy, 3 proper castle, 4 rich castle, 5 royal palace of gold, 6 legendary and magical. For each line put its six names in order from tier 1 to tier 6. Answer only with JSON: {"line number": ["name", ... six names], ...}\n\n'
        with ThreadPoolExecutor(4) as ex: A = list(ex.map(lambda p: ask(head+'\n'.join(f'{i+1}. '+', '.join(s) for i, s in p)), parts))
        got = {int(k): v for a in A for k, v in a.items()}; ok = 0
        for i, b in enumerate(B):
            w = [n for n, _ in b['t']]; g = got.get(i+1, []); m = [(n, w.index(n)+1, g.index(n)+1) for n in w if n in g and w.index(n) != g.index(n)]; ok += sum(n in g and w.index(n) == g.index(n) for n in w)
            if m: print('  ', b['now'], ' '.join(f'{n} {a}->{c};' for n, a, c in m))
        print(ok, 'of', 6*len(B), 'in their place')
