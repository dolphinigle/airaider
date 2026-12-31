"""Haiku reads the envoys' 6,300 lines at a quest's start: which kind of noise opens each (as E-0754 expr.py does for the mercs). -> envoy-kinds.json {place: {faction: [kind, ...]}}, in the order of E-0725 openings.jsonl"""
import sys, json, glob, re, pathlib, random, time, collections as C
from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, glob.glob(str(H.parent/'E-0754-*'))[0]); import trial
OUT = H/'raw/envoy-expr'; OUT.mkdir(parents=True, exist_ok=True); D = [json.loads(l) for l in open(glob.glob(str(H.parent/'E-0725-*'))[0] + '/openings.jsonl')]
K = [k for k in trial.KINDS if k not in ('Leave it to me', 'Refusing', 'Flustered', 'Scared', 'Attacking', 'Agreeing')]
ROSTER = (H.parents[1]/'docs/design/factions.artifact.html').read_text().split('const ROSTER = [')[1]; F = dict(zip('jarldom kingdom empire isles tribes bazaar woods throne horde'.split(), re.findall(r"envoy: '([^']*)'.*?personality: '((?:[^'\\]|\\.)*)'", ROSTER, re.S)))
SYS = """In a fantasy game the envoy of a faction sees a squad off on a quest and says a line. As it appears the envoy makes one short recorded sound of their own: one or two words or a noise, not the line itself. You choose which kind of sound fits in front of each line. It must match what the line does and the feeling in it, as this very person means it: dry humour is Laughing only if they are truly amused. Asking only when the line really asks. When several fit, take the one with the most feeling in it; Telling is for calm, plain lines and for advice. The kinds:
""" + '\n'.join(f'- {k}: {trial.KINDS[k]}' for k in K) + '\n\nAnswer with one line for each number and nothing else: number, a space, the kind.'
def one(j):
    f, n, L = j; p = OUT/f'{f}-{n:02}.json'; G = {int(a): b for a, b in json.loads(p.read_text()).items()} if p.exists() else {}; c = 0
    for t in range(4):
        left = [i for i in range(len(L)) if i not in G]
        if not left: break
        try: o, x = trial.ask(SYS, f'The speaker: {F[f][0]}. {F[f][1]}\n\n' + '\n'.join(f'{i+1}. {L[i]}' for i in left), 'haiku'); c += x['usd']
        except Exception as e: print(f, n, 'again', str(e)[:100], flush=True); time.sleep(10 + 20 * random.random()); continue
        G.update({int(m[1]) - 1: m[2] for m in re.finditer(r'^\s*(\d+)[.:]?\s+(.+?)\s*$', o, re.M) if m[2] in K and 1 <= int(m[1]) <= len(L)}); p.write_text(json.dumps(G))
    return f, n, G, c, len(L)
A = {f: [t for x in D for t in x.get(f, [])] for f in F}; J = [(f, n, A[f][n*100:n*100+100]) for f in F for n in range(-(-len(A[f]) // 100))]
with ThreadPoolExecutor(8) as ex: Z = list(ex.map(one, J))
G = {f: {} for f in F}; [G[f].update({n*100+i: k for i, k in g.items()}) for f, n, g, _, _ in Z]; miss = sum(len(A[f]) - len(G[f]) for f in F); O = {}; at = C.Counter()
for x in D:
    for f in F:
        for _ in x.get(f, []): O.setdefault(x['id'], {}).setdefault(f, []).append(G[f].get(at[f], 'Telling')); at[f] += 1
(H/'envoy-kinds.json').write_text('{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in O.items()) + '\n}\n')
print('lines', sum(map(len, A.values())), 'without an answer', miss, f'worth ${sum(z[3] for z in Z):.2f}'); T = C.Counter(k for g in G.values() for k in g.values()); print(T.most_common())
for f in F: print(f, C.Counter(G[f].values()).most_common())
