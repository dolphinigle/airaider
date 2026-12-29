"""The writing of all sets.  write.py deal: raw/write/NN-who.txt for 14 writers.  write.py check NN: the faults of sets/NN.txt.  write.py all: every set together"""
import sys, re, pathlib, collections, itertools, variety as V
H = V.H; W = H/'raw/write'; DOC = V.voices.DOC; VO = V.voices.V
DONE = V.read(V.E9/'sets.txt') | V.read(H/'table.txt') | V.read(H/'full.txt')
G = {'01': ['Kind hearts'], '02': ['Drama', 'Faith and honour'], '03': ['Eager and earnest'], '04': ['Shy and worried'], '05': ['Loud and cheerful'], '06': ['Proud', 0], '07': ['Proud', 1],
     '08': ['Cool and quiet'], '09': ['Grumbling and sharp'], '10': ['Dangerous'], '11': ['Sly', 'Charmers'], '12': ['Coin and comfort'], '13': ['Thralls: who they still are', 0], '14': ['Thralls: who they still are', 1], '15': ['Thralls: what being held made of them']}
def names(n):
    g = G[n]
    if len(g) == 2 and isinstance(g[1], int): L = [k for k, d in DOC.items() if d['family'] == g[0]]; h = (len(L)+1)//2; return L[h:] if g[1] else L[:h]
    return [k for k, d in DOC.items() if d['family'] in g]
def wants(n): return [(k, g) for k in names(n) for g, s in zip(('man', 'woman'), VO[k]) if s and (k, g) not in DONE]
def deal():
    for n in G:
        t = ''
        for k in names(n):
            d = DOC[k]; ws = [g for a, g in wants(n) if a == k]; have = [g for a, g in DONE if a == k]
            t += f"\n=== {k} === write: {', '.join(ws) or 'nothing'}"+(f" (already written: {', '.join(have)}; see done.txt)" if have else '')+f"\nWho: {d['who']}\nTalks: {d['talks']}\n"+(f"Apart from: {d['apart']}\n" if d['apart'] else '')+''.join(f'- {a}: "{b}"\n' for a, b in d['lines'].items())+''.join(f'Voice, {g}: {s}\n' for g, s in zip(('man', 'woman'), VO[k]) if s)
        (W/f'{n}-who.txt').write_text(t.lstrip()); print(n, len(names(n)), len(wants(n)), G[n])
    (W/'done.txt').write_text('\n'.join((V.E9/'sets.txt' if f == 's' else H/f).read_text() for f in ('s', 'full.txt', 'table.txt')).replace(' [attacking an enemy]', '').replace(' [hit by an enemy]', '').replace(' [struck down by an enemy]', ''))
LONG = {'Attack': 1, 'Hurt': 1, 'Attacking': 5, 'Knocked out': 6, 'Hello': 6, 'Given a job': 6, 'Sent on a quest': 6}
BAD = re.compile(r"\b(ow|oww+|uhh+|a+h{3,}|[a-z]*([a-z])\2{4,}[a-z]*)\b|<|\*", re.I)
def faults(S, cap=5):
    out = []; use = collections.defaultdict(set); own = collections.defaultdict(set)
    for w, m in S.items():
        gag = 'Gagged' in w[0]; x = [y for y in V.one(w, m) if not (gag and 'open with' in y)]+V.direction(w, m)
        for k in V.KINDS:
            for t, d in m.get(k, []):
                n = len(re.sub(r'[^\w\' -]', ' ', t).split())
                if n > LONG.get(k, 4)+(k not in LONG and ',' in t) and k not in V.FIGHT: x.append(f'{k}: {n} words: "{t}"')
                if BAD.search(t): x.append(f'{k}: a sound Gemini plays badly: "{t}"')
                if k in ('Attack', 'Attacking', 'Hurt', 'Knocked out') and d: x.append(f'{k}: no direction, code adds it')
                if k not in V.FIGHT and not gag: (own if k in V.OWN else use)[V.norm(t)].add(w)
        if (q := sum(t.startswith('...') for k in V.KINDS for t, _ in m.get(k, []))) > 6: x.append(f'{q} lines start with "..." (at most 6)')
        nd = [d for k, L in m.items() if k not in ('Voice', 'Attack', 'Attacking', 'Hurt', 'Knocked out') for _, d in L]
        if nd and sum(map(bool, nd)) > 20 and not gag: x.append(f'{sum(map(bool, nd))} of {len(nd)} clips have a direction (at most 20)')
        out += [f'{w[0]} {w[1]} | {y}' for y in x]
    out += [f'"{t}" in {len(W_)} sets (at most {cap}): {sorted(W_)}' for t, W_ in use.items() if len(W_) > cap and not V.bare(t) and t not in ('thank you', 'thanks')]
    dia = {w: {V.norm(t) for k in V.KINDS if k not in V.FIGHT for t, _ in m.get(k, []) if not V.bare(t)} for w, m in S.items() if 'Gagged' not in w[0]}
    for a, b in itertools.combinations(dia, 2):
        s = dia[a] & dia[b]; lim = 5 if a[0] == b[0] else 10
        if len(s) > lim: out.append(f'alike: {a} and {b} share {len(s)} (at most {lim}): {sorted(s)}')
    return out, own
def new(ns=None): S = {}; [S.update(V.read(f)) for f in sorted((H/'sets').glob('*.txt')) if not ns or f.stem in ns]; return S
if __name__ == '__main__':
    a = sys.argv[1]
    if a == 'deal': deal()
    if a == 'check':
        n = sys.argv[2]; S = new([n]); w = wants(n); o, own = faults(S); o = [f'missing: {x}' for x in w if x not in S]+[f'not asked for: {x}' for x in S if x not in w]+o
        fam = [(t, W_) for t, W_ in own.items() if len(W_) > 1]; o += [f'click or last line "{t}" twice in your file: {sorted(W_)}' for t, W_ in fam]
        print(len(S), 'of', len(w), 'sets;', len(o), 'faults', *o, sep='\n')
    if a == 'all':
        S = DONE | new(); w = [x for n in G for x in wants(n)]; print(len(S), 'sets; missing', len([x for x in w if x not in S])); o, own = faults(new(), 90); b, A = V.between(S); print(len(o), *o, sep='\n'); print('between:', len(b), *b, sep='\n'); print('most alike', *A[:6], sep='\n')
