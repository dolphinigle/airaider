"""enemies.txt: read it; `python3 etable.py` checks: 58 voices, 4 cries and 3 threats, lengths, copies, known keywords, no pair of keywords twice for a gender."""
import re, collections as C, pathlib, glob
H = pathlib.Path(__file__).resolve().parent
KW = 'rich resonant full-voiced deep booming commanding firm hard-hitting ringing textured raspy husky smoky crackly soft-spoken airy whispery mellow velvety silky crisp nasal thin high excitable animated fast-paced lumbering drawling slurred monotone'.split()
def read():
    R = {}
    for b in re.split(r'^## ', (H/'enemies.txt').read_text(), flags=re.M)[1:]:
        L = b.strip().splitlines(); t, g = L[0].split(' | '); d = dict(x.split(' | ', 1) for x in L[1:])
        R[t, g] = dict(voice=d['Voice'], kept=d.get('Kept'), cry=d['Cry'].split(' / '), threat=d['Threat'].split(' / '), kw=[k for k in KW if re.search(rf'(?<![\w-]){k}(?![\w-])', d['Voice'].split(' with ')[-1])])
    return R
if __name__ == '__main__':
    R = read(); bad = []; seen = C.Counter(x.lower() for r in R.values() for x in r['cry'] + r['threat'])
    for k, r in R.items():
        if len(r['cry']) != 4 or len(r['threat']) != 3: bad.append((k, 'count'))
        if r['kept']: continue   # one of the trials' voices, still at Google: its description stays word for word
        if len(r['kw']) != 2: bad.append((k, r['kw']))
        if not re.search(r'(twent|thirt|fort|fift)ies', r['voice']): bad.append((k, 'age'))
        bad += [(k, 'long', x) for x in r['cry'] if len(x.split()) > 4] + [(k, 'long', x) for x in r['threat'] if len(x.split()) > 6]
    bad += [('twice', x) for x, n in seen.items() if n > 1]
    for g in ('man', 'woman'):
        P = C.defaultdict(list); [P[tuple(sorted(r['kw']))].append(k[0]) for k, r in R.items() if k[1] == g and not r['kept']]; bad += [(g, p, v) for p, v in P.items() if len(v) > 1]
        print(g, C.Counter(w for k, r in R.items() if k[1] == g for w in r['kw']).most_common(9))
    print(len(R), 'voices', sum(len(r['cry'] + r['threat']) for r in R.values()), 'lines;', len(bad), 'findings', *bad, sep='\n ')
