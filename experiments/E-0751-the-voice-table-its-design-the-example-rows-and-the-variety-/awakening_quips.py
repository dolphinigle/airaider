"""How Awakening uses its nervous, shy, scared, sad and thankful clips: one clip, how many different lines.  python3 -I awakening_quips.py r.zip"""
import re, sys, zipfile, collections, statistics as st
z = zipfile.ZipFile(sys.argv[1]); T = [z.read(n).decode('utf-8-sig', 'ignore') for n in z.namelist() if n.endswith('.txt')]
E = {'通常': 'normal', '笑': 'smile', '怒': 'angry', '苦': 'pained', '照': 'blush', '汗': 'sweat', 'キメ': 'cool', '驚': 'surprised', '怯': 'scared', '幸': 'joy'}
R = collections.defaultdict(list); F = collections.defaultdict(collections.Counter)
for t in T:
    for m in re.finditer(r'MID_[^:\n]*: (.*)', t):
        cur = {}
        for part in re.split(r'(?=\$Ws)', m[1]):
            w = re.match(r'\$Ws([^|]*)\|', part)
            if not w: continue
            e = re.search(r'\$E([^|]*)\|', part)
            if e: cur[w[1]] = [E.get(x, x) for x in e[1].split(',') if x]
            c = re.sub(r'\$(?:W[a-z]|E|S[a-z]{2}|w|N[a-z]|t|G|F[a-z]|c|R|a|b|l|n)[^|$]*(?:\|\d*)?\|?', '', part.split('$k')[0]).replace('\\n', ' ').split('|')[-1].strip()
            for v in re.findall(r'\$Sv[pj e]*SE_VOICE_([A-Z_0-9]+)', part)[:1]:
                if '_EVT_' in v and c: R[v].append(c); F[v].update(cur.get(w[1], ['normal']))
D = {v: len(set(L)) for v, L in R.items()}; use = [v for v in R if len(R[v]) >= 5]
print(len(R), 'clips;', len(use), 'played 5 times or more; different lines behind one clip: median', st.median(D[v] for v in use), 'most', max(D.values()))
for name, test in {'sweat (nervous)': lambda v: F[v]['sweat'], 'blush (shy)': lambda v: F[v]['blush'], 'pained (sad, worried)': lambda v: F[v]['pained'], 'thanks in the line': lambda v: sum('thank' in x.lower() for x in R[v])}.items():
    L = sorted(((test(v)/len(R[v]), v) for v in use if test(v) >= max(4, .35*len(R[v]))), reverse=True)
    print(f'\n## {name}: {len(L)} clips; lines behind each: median', st.median([D[v] for _, v in L]) if L else 0)
    for s, v in L[:9]: print(f' {v} x{len(R[v])} |', ' ~ '.join(x[:52] for x in list(dict.fromkeys(R[v]))[:7]))
N = [c for v in R for c in R[v] if F[v]['sweat'] or F[v]['blush']]
op = collections.Counter(re.match(r"[^.!?,]*[.!?,]*", c)[0].strip().lower() for v in R for c in R[v]); 
print('\nopenings, thanks:', [(k, n) for k, n in op.most_common(4000) if 'thank' in k or 'grateful' in k or 'appreciate' in k][:22])
print('openings, nervous:', [(k, n) for k, n in op.most_common(4000) if re.match(r"(\w{1,2})-\1|um|uh|er\b|eep|oh no|oh dear|s-s", k)][:45])
