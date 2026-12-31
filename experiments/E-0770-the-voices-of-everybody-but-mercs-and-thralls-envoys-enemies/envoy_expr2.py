"""Opus low reads again only the lines Haiku gave a strong kind (Pleased, Angry, Thankful, Asking, Surprised, Thinking), where the first test found it wrong most: a wrong strong noise is worse than a plain one. Changes envoy-kinds.json. Then once more for the 821 of `Laughing`."""
import sys, json, pathlib; A = sys.argv[1:]; sys.argv = ['x']; H = pathlib.Path(__file__).resolve().parent
src = (H/'envoy_expr.py').read_text().split('def one(j)')[0]; ns = {'__file__': str(H/'envoy_expr.py')}; exec(src, ns); import re, collections as C, trial
from concurrent.futures import ThreadPoolExecutor
K = json.load(open(H/'envoy-kinds.json')); D, F = ns['D'], ns['F']; S = set(A) or {'Pleased', 'Angry', 'Thankful', 'Asking', 'Surprised', 'Thinking'}
W = {f: [(x['id'], i, t) for x in D for i, t in enumerate(x.get(f, [])) if K[x['id']][f][i] in S] for f in F}; J = [(f, W[f][n:n+130]) for f in F for n in range(0, len(W[f]), 130)]
SYS = ns['SYS'].replace('When several fit, take the one with the most feeling in it;', 'Be careful with the strong kinds: Pleased only when the line itself is glad about something good, never for a missing friend or dry humour; Laughing only when the envoy is truly amused, never before pain or danger; Angry only for real anger, not for advice or a joke; Thankful only when the envoy thanks the squad; Asking only when the line asks the squad something. In doubt take')
SYS = SYS.replace('In doubt take Telling is for calm', 'In doubt take Telling: it is for calm')
def one(j):
    f, L = j; G = {}
    for _ in range(3):
        o, c = trial.ask(SYS, f'The speaker: {F[f][0]}. {F[f][1]}\n\n' + '\n'.join(f'{i}. {t}' for i, (_, _, t) in enumerate(L)), 'opus'); G.update({int(m[1]): m[2] for m in re.finditer(r'^\s*(\d+)[.:]?\s+(.+?)\s*$', o, re.M) if m[2] in ns['K'] and int(m[1]) < len(L)})
        if len(G) == len(L): break
    return f, L, G, c['usd']
ch = C.Counter()
with ThreadPoolExecutor(6) as ex: Z = list(ex.map(one, J))
for f, L, G, _ in Z:
    for n, k in G.items():
        p, i, _ = L[n]; a = K[p][f][i]; K[p][f][i] = k
        if a != k: ch[a, k] += 1
(H/'envoy-kinds.json').write_text('{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in K.items()) + '\n}\n')
print(sum(map(len, W.values())), 'read again in', len(J), 'calls, worth', round(sum(z[3] for z in Z), 2), '; changed', sum(ch.values()), ch.most_common(8)); print(C.Counter(k for y in K.values() for v in y.values() for k in v).most_common())
