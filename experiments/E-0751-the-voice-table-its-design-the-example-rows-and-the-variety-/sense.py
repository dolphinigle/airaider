"""Does every clip fit any text?  sense.py deal: raw/sense/NN.txt, each set beside real lines its person says at those moments (E-0684).  sense.py apply: the readers' raw/sense/NN-mend.txt go into sets/NN.txt"""
import sys, re, json, random, write, variety as V
H = V.H; O = H/'raw/sense'; O.mkdir(parents=True, exist_ok=True); F = next(H.parent.glob('E-0684*'))/'final'
MOM = {'Hello': 'You look in on them', 'Given a job': 'Put to work', 'Sent on a quest': 'Sent on a quest', 'Thankful': 'Given a relic'}
slug = lambda p: re.sub(r'[^a-z0-9]+', '-', p.lower()).strip('-')
def real(p, g, k, n=5):
    f = F/f'{slug(p)}.json'
    if not f.exists(): return []
    own = json.loads(f.read_text()).get('own', {}); L = [x for s in own.values() for m, xs in s.get(g, {}).items() if m.startswith(MOM[k]) for x in xs]
    return random.Random(p+g+k).sample(L, min(n, len(L)))
def deal():
    for n in sys.argv[2:] or write.G:
        S = write.new([n]); t = ''; no = set()
        for (p, g), m in S.items():
            d = write.DOC[p]; t += f"\n=== {p} | {g} ===\nWho: {d['who']}\nTalks: {d['talks']}\n"
            for k in V.KINDS:
                t += f"{k} | "+' / '.join(a+(f' [{b}]' if b else '') for a, b in m[k])+'\n'
                if k in MOM:
                    r = real(p, g, k); t += ''.join(f'      on the screen: "{x}"\n' for x in r); no |= {p} if not r else set()
        (O/f'{n}.txt').write_text(t.lstrip()); print(n, len(S), len(t), 'no real lines:', no or '')
def apply():
    for f in sorted(O.glob('??-mend.txt')):
        if sys.argv[2:] and f.stem[:2] not in sys.argv[2:]: continue   # only readers that are done
        n = f.stem[:2]; q = H/'sets'/f'{n}.txt'; T = q.read_text().splitlines(); ok = bad = 0
        for l in f.read_text().splitlines():
            x = [y.strip() for y in l.split(' | ')]
            if len(x) < 5 or l[0] == '#': continue
            p, g, k, old, new = x[:5]; cur = None; hit = False
            for i, r in enumerate(T):
                if r.startswith('## '): cur = tuple(r[3:].split(' | '))
                elif cur == (p, g) and r.startswith(k+' | '):
                    c = r.split(' | ', 1)[1].split(' / ')
                    if old in c: c[c.index(old)] = new; T[i] = k+' | '+' / '.join(c); hit = True
            ok += hit; bad += not hit
            if not hit: print('  not found:', l)
        q.write_text('\n'.join(T)+'\n'); f.rename(f.with_name(f'{n}-mend-done.txt')); print(n, ok, 'mended', bad, 'not found')
def everywhere():
    """the readers by kind: raw/rules/*-mend.txt go into whatever file holds the set; sets the designer heard are only listed"""
    HEARD = {w for w in V.read(V.E9/'sets.txt')} | set(V.read(H/'full.txt')) | {('thrall: Cheerful survivor', 'man')} if not sys.argv[2:] else set()   # `everywhere heard`: those too (the designer, 2026-12-30)
    FS = [V.E9/'sets.txt', H/'full.txt', H/'table.txt', *sorted((H/'sets').glob('*.txt'))]; T = {f: f.read_text().splitlines() for f in FS}; ok = 0
    for f in sorted((H/'raw/rules').glob('final-mend.txt')):
        for l in f.read_text().splitlines():
            x = [y.strip() for y in l.split(' | ')]
            if len(x) < 5 or l[0] == '#': continue
            p, g, k, old, new = x[:5]; hit = False
            if (p, g) in HEARD: print('  heard by the designer, not changed:', l); continue
            for t in T.values():
                cur = None
                for i, r in enumerate(t):
                    if r.startswith('## '): cur = tuple(r[3:].split(' | '))
                    elif cur == (p, g) and r.startswith(k+' | '):
                        c = r.split(' | ', 1)[1].split(' / ')
                        if old in c: c[c.index(old)] = new; t[i] = k+' | '+' / '.join(c); hit = True
            ok += hit
            if not hit: print('  not found:', f.stem, l)
        f.rename(f.with_name(f.stem+'-done.txt'))
    for f, t in T.items(): f.write_text('\n'.join(t)+'\n')
    print(ok, 'mended')
if __name__ == '__main__': {'deal': deal, 'apply': apply, 'everywhere': everywhere}[sys.argv[1]]()
