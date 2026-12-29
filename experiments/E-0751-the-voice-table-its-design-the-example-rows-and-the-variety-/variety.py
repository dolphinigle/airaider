"""The variety checks that code can do.  python3 variety.py [table.txt ...]   (E-0749 sets.txt is always read with them, as the accepted four)"""
import re, sys, collections, itertools, pathlib
H = pathlib.Path(__file__).resolve().parent; E9 = next(H.parent.glob('E-0749*')); sys.path.insert(0, str(E9))
import noises, voices
KINDS = {r[0]: r[4] for g in noises.N for r in g[2]}
FIGHT = {'Attack', 'Hurt'}                                          # noises: no rule between sets
OWN = ['Hello', 'Given a job', 'Sent on a quest', 'Knocked out']    # as good as their own
BARE = re.compile(r"(hmm*|haa*h|ha|heh?|hee|hah|ho|oh|ah|aah|what|huh|ugh|phew|hmph|yes|no)")  # a bare sound: every word is one of these
MAXOPEN, OWNMAX, SHARE, ALIKE, DIR = 5, 4, .25, 12, 4   # .25 and 12 since the words must fit any text (point 3864)
words = lambda t: re.findall(r"[a-z']+", re.sub(r'\b([a-z]{1,2})-(?=\1)', '', t.lower()))
norm = lambda t: ' '.join(words(t)); bare = lambda t: all(BARE.fullmatch(w) for w in words(t))
def read(f):
    S = {}
    for l in pathlib.Path(f).read_text().splitlines():
        if l.startswith('## '): cur = tuple(l[3:].split(' | ')); S[cur] = {}
        elif l and l[0] != '#':
            k, r = l.split(' | ', 1); S[cur][k] = r if k == 'Voice' else [(m[1], m[2] or '') for m in (re.fullmatch(r'(.+?)(?: \[(.+)\])?', x.strip()) for x in r.split(' / '))]
    return S
def family(w): return voices.DOC[w[0]]['family']
def one(w, m):
    """inside one set"""
    out = [f'{k}: {len(m.get(k, []))} clips, wants {n}' for k, n in KINDS.items() if len(m.get(k, [])) != n]
    T = [t.lower() for k in KINDS for t, _ in m.get(k, [])]; out += [f'twice: "{t}"' for t, n in collections.Counter(T).items() if n > 1]
    op = collections.Counter(words(t)[0] for t in T); out += [f'{n} clips open with "{o}"' for o, n in op.items() if n > MAXOPEN]
    return out
def direction(w, m): return [f'direction over {DIR} words: {d}' for k in m if k != 'Voice' for _, d in m[k] if len(d.split()) > DIR and ' an enemy' not in d and ' by an enemy' not in d]+[f'"{b[0]}" in a direction: {d}' for k in m if k != 'Voice' for _, d in m[k] if (b := re.search(r'\b(short|sharp|cry of|old|young|accent|man|woman)\b', d))]
def between(S):
    out = []; n = len(S); use = collections.defaultdict(set); own = collections.defaultdict(set)
    for w, m in S.items():
        for k in KINDS:
            if k in FIGHT: continue
            for t, _ in m.get(k, []): (own if k in OWN else use)[norm(t)].add(w)
    for t, W in own.items():
        fam = collections.Counter(map(family, W))
        if len(W) > OWNMAX or max(fam.values()) > 1: out.append(f'own line "{t}" in {len(W)} sets: {sorted(W)}')
    cap = max(3, round(SHARE*n)); out += [f'"{t}" in {len(W)} of {n} sets (at most {cap})' for t, W in sorted(use.items(), key=lambda x: -len(x[1])) if len(W) > cap and not bare(t) and t not in ('thank you', 'thanks')]   # a plain thanks is free: the designer's own example
    dia = {w: {norm(t) for k in KINDS if k not in FIGHT for t, _ in m.get(k, []) if not bare(t)} for w, m in S.items()}
    A = sorted(((len(dia[a] & dia[b]), a, b, dia[a] & dia[b]) for a, b in itertools.combinations(S, 2)), key=lambda x: -x[0])
    out += [f'alike: {a} and {b} share {k}: {x}' for k, a, b, x in A if k > ALIKE]
    return out, A
AGES = r'(early twenties|late twenties|twenties|thirties|forties|fifties|sixties|seventies)'; MODS = {'a', 'an', 'slightly', 'very', 'and', 'full', 'little', 'the', 'low'} - {'low', 'full'}
def voice(V):
    """V: (name, gender) -> sentence. Same age and same texture inside a family; a texture word on too many; an age and a texture together on too many"""
    out = []; w1 = collections.defaultdict(set); aw = collections.defaultdict(set); fam = collections.defaultdict(set); n = collections.Counter(g for _, g in V)
    for (p, g), s in V.items():
        a = re.search(AGES, s); m = re.search(r'with (?:an? )?(.*?)\bvoice', s); T = [x for x in re.findall(r'[a-z-]+', m[1]) if x not in MODS] if m else []
        for t in set(T): w1[g, t].add(p); aw[g, a[1], t].add(p)
        if T: fam[g, family((p, g)), a[1], T[0]].add(p)
    out += [f'{g}: "{t}" in {len(P)} of {n[g]} voices' for (g, t), P in sorted(w1.items(), key=lambda x: -len(x[1])) if len(P) > max(2, .10*n[g])]
    out += [f'{g}, {a}, {t}: {len(P)} voices: {sorted(P)}' for (g, a, t), P in sorted(aw.items(), key=lambda x: -len(x[1])) if len(P) > 6]
    out += [f'one family, {g}, {a}, {t}: {sorted(P)}' for (g, f, a, t), P in fam.items() if len(P) > 1]
    return out
if __name__ == '__main__':
    old = read(E9/'sets.txt'); new = {}
    for f in sys.argv[1:] or [H/'table.txt']: new |= read(f)
    S = old | new; print(len(old), 'accepted and', len(new), 'new sets')
    for w, m in S.items(): x = one(w, m)+(direction(w, m) if w in new else []); print(' ', w, x or 'ok')
    o, A = between(S); print('between sets:', *(o or ['ok']), sep='\n  '); print('most alike:', *[(k, a, b, sorted(x)) for k, a, b, x in A[:5]], sep='\n  ')
    print('voices of these sets:', *(voice({w: m['Voice'] for w, m in new.items() if 'Voice' in m}) or ['ok']), sep='\n  ')
    d = [d for w in new for k, L in new[w].items() if k != 'Voice' and k not in FIGHT | {'Attacking', 'Knocked out'} for _, d in L]; print('no direction:', f'{sum(not x for x in d)} of {len(d)} dialogue clips')
    import keywords; x = keywords.check(keywords.read())[0]; print(f'all {sum(bool(y) for p in voices.V.values() for y in p)} voices: {len(x)} findings', *x, sep='\n  ')   # by keywords since point 3857: pairs, not the first word
