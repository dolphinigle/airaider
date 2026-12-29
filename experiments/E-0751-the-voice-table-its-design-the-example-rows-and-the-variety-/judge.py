"""The readers' changes: every new wording must win or draw, unseen, against the old line.  judge.py deal | score"""
import re, sys, json, random, glob, write, variety as V; O = V.H/'raw/rules'; J = O/'judge'
HARD = re.compile(r'sexual|master|hired|leader', re.I)      # goes in unjudged, like the thrall reader's and those that change only the direction
kind = lambda k: k if k in V.KINDS else k.replace('-', ' ')
def rows():
    seen = {}; 
    for f in ['H'] + list('ABCDEFG'):            # the thrall reader's word comes first
        for l in (O/f'{f}-mend.txt').read_text().splitlines():
            x = [y.strip() for y in l.split(' | ')]
            if len(x) < 5 or l[0] == '#': continue
            k = (x[0], x[1], kind(x[2]), x[3])
            if k not in seen: seen[k] = (x[4], x[5] if len(x) > 5 else '', f)
    return seen
bare = lambda s: re.sub(r' \[.*\]$', '', s)
if __name__ == '__main__':
    R = rows(); soft = {k: v for k, v in R.items() if bare(k[3]) != bare(v[0]) and v[2] != 'H' and not HARD.search(v[1])}
    print(len(R), 'changes;', len(R)-len(soft), 'go in,', len(soft), 'to the judges')
    if sys.argv[1] == 'deal':
        J.mkdir(exist_ok=True); r = random.Random(7); L = sorted(soft.items(), key=lambda kv: (list(V.KINDS).index(kv[0][2]), kv[0])); n = 6; key = {}
        for i in range(n):
            t = ''; k0 = None
            for j, (k, v) in enumerate(L[len(L)*i//n:len(L)*(i+1)//n]):
                a, b = (k[3], v[0]) if (o := r.random() < .5) else (v[0], k[3]); no = f'{i+1}-{j+1}'; key[no] = [*k, v[0], v[2], 'A' if o else 'B']
                if k[2] != k0: t += f'\n## {k[2]}\n'; k0 = k[2]
                t += f'{no} | {k[0]}, {"him" if k[1]=="man" else "her"} | A: {a} | B: {b}\n'
            (J/f'{i+1}.txt').write_text(t.lstrip()); print(i+1, len(t))
        (J.parent/'judge-key.json').write_text(json.dumps(key, ensure_ascii=False, indent=0))
    if sys.argv[1] == 'score':
        key = json.loads((J.parent/'judge-key.json').read_text()); out = []; T = dict(old=0, new=0, same=0, third=0, missing=0)
        W = {}
        for f in J.glob('*-says.txt'):
            for l in f.read_text().splitlines():
                m = re.match(r'(\d-\d+) \| (A|B|=|C: .+)$', l.strip())
                if m: W[m[1]] = m[2]
        for k, v in R.items():
            if k not in soft: out.append((*k, v[0], v[1]))
        for no, (p, g, k, old, new, who, oldis) in key.items():
            w = W.get(no)
            if w is None: T['missing'] += 1; continue
            if w == '=': T['same'] += 1; out.append((p, g, k, old, new, 'variety, as good'))
            elif w.startswith('C: '): T['third'] += 1; out.append((p, g, k, old, w[3:].strip(), 'both faulty'))
            elif w == oldis: T['old'] += 1
            else: T['new'] += 1; out.append((p, g, k, old, new, 'judged better'))
        print(T, len(out), 'to apply'); (O/'final.txt').write_text('\n'.join(' | '.join(x) for x in out)+'\n')
