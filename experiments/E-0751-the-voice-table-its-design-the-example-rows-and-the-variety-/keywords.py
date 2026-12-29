"""keywords.txt: checks; `python3 keywords.py write` makes the sentences -> E-0749 voices.txt"""
import re, sys, glob, collections, itertools, pathlib
H = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(H)); import variety as V
KEYWORDS = {  # group: keyword -> how it comes out (the designer's ears, E-0751)
 'Full and strong': 'rich, resonant, full-voiced, deep, booming, commanding, firm, hard-hitting, ringing', 'Rough': 'textured, raspy, husky, smoky, crackly, vocal fry',
 'Soft': 'soft-spoken, airy, breathy, whispery, intimate, mellow', 'Smooth': 'velvety, silky', 'Sharp and thin': 'crisp, nasal, thin, high',
 'Lively': 'excitable, animated, fast-paced', 'Slow or still': 'unhurried, lumbering, drawling, drowsy, slurred, monotone, robotic'}
GROUP = {w: g for g, x in KEYWORDS.items() for w in x.split(', ')}
KEEP = {('grump', 'm'), ('tsundere', 'w'), ('thrall: Still in charge', 'm'), ('thrall: Defiant', 'w')}
def text(age, kw, who):
    adj = [k for k in kw if k not in ('vocal fry', 'full-voiced')]; full = 'full-voiced' in kw
    a = ', '.join(adj+(['full-voiced'] if full else [])); art = 'an' if a[0] in 'aeiou' else 'a'
    return f"{age}: with {art} {a} {'sound' if full else 'voice'}{' and a touch of vocal fry' if 'vocal fry' in kw else ''}, {who}"
def read():
    R = {}
    for l in (H/'keywords.txt').read_text().splitlines():
        if l[0] == '#': continue
        k, m, w = [x.strip() for x in l.split('|')]; his = ''
        for g, x in (('m', m), ('w', w)):
            if not x: continue
            if x == 'accepted': assert (k, g) in KEEP; R[k, g] = None; continue
            a, kw, who = [y.strip() for y in x.split(' / ')]
            if who == '=': who = his
            else: his = who
            kw = kw.split(', '); assert all(z in GROUP for z in kw), (k, kw); assert not (g == 'm' and 'silky' in kw), k
            R[k, g] = (a, kw, who)
    return R
def check(R):
    out = []; use = {'m': collections.Counter(), 'w': collections.Counter()}; pair = collections.defaultdict(list); n = collections.Counter(g for _, g in R)
    for (k, g), x in R.items():
        if not x: continue
        use[g].update(x[1]); fam = V.voices.DOC[k]['family']
        for p in itertools.combinations(sorted(x[1]), 2): pair[g, p].append((k, fam, x[0]))
    out += [f'{g}: {w} in {c} of {n[g]}' for g in use for w, c in use[g].items() if c > .13*n[g]]
    out += [f'{g} {p}: {len(L)}: {[y[0] for y in L]}' for (g, p), L in pair.items() if len(L) > 4]
    out += [f'one group, {g} {p}: {[y[0] for y in L]}' for (g, p), L in pair.items() if len({y[1] for y in L}) < len(L)]
    out += [f'same age and words, {g} {p}: {[y[0] for y in L if y[2] == a]}' for (g, p), L in pair.items() for a in {y[2] for y in L} if sum(y[2] == a for y in L) > 2]
    return out, use
if __name__ == '__main__':
    R = read(); o, use = check(R); print(len(R), 'voices;', 'missing', set(V.voices.V)-{k for k, _ in R}, 'findings', len(o), *o, sep='\n '); print({w: (use['m'][w], use['w'][w]) for w in GROUP})
    if sys.argv[1:] == ['write']:
        f = next(H.parent.glob('E-0749*'))/'voices.txt'; old = {}
        for l in f.read_text().splitlines():
            if l[0] != '#': k, m, w = [x.strip() for x in l.split('|')]; old[k, 'm'] = m; old[k, 'w'] = w
        rows = ['# name | him | her.  "30: with ..." becomes "A man in his thirties with ...". Word for word what Gemini gets. MADE by E-0751 keywords.py from its keywords.txt: change it there.']
        for k in V.voices.V: rows.append(f"{k} | {' | '.join('' if (k, g) not in R else old[k, g] if R[k, g] is None else text(*R[k, g]) for g in 'mw')}")
        f.write_text('\n'.join(rows)+'\n'); print('written', len(rows)-1)
