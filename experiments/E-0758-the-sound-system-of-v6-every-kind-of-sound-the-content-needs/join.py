"""The new names of the reading so far -> Opus joins those that mean the same, sends each to the nearest listed name or keeps it as a new one.
python3 -B join.py <rare>   kept only when at least <rare> things ask for it (else its nearest) -> grown.json (new list words), raw/joined.json (every "new: x" -> its final name)"""
import collections, glob, json, os, random, sys; RARE = int((sys.argv + ['3'])[1]); sys.argv = ['x', 'count']
import importlib; p = importlib.import_module('pass'); H = p.w.H; EFF = {'work', 'gives'}
def words():
    C = {'sounds': collections.Counter(), 'ambience': collections.Counter()}; ex = {}
    def see(x, i):
        for k, v in x.items():
            if k == 'skills': [see(y, i) for y in v]
            elif k in p.OPEN:
                for y in (v if isinstance(v, list) else [v]):
                    if y.startswith('new: '): C['sounds' if k in EFF else 'ambience'][y[5:]] += 1; ex.setdefault(y[5:], i)
    for f in glob.glob(p.O + '/*/*.json'): [see(x, x['id']) for x in json.load(open(f))]
    return C, ex
if __name__ == '__main__':
    C, ex = words(); J = json.load(open(H + '/raw/joined.json')) if os.path.exists(H + '/raw/joined.json') else {'sounds': {}, 'ambience': {}}; G = json.load(open(H + '/grown.json')) if os.path.exists(H + '/grown.json') else {'sounds': {}, 'ambience': {}}
    for pool, lists in (('sounds', p.SOUND), ('ambience', p.AMB)):
        N = [(k, n) for k, n in C[pool].most_common() if k not in J[pool]]; print(pool, len(C[pool]), 'new names,', sum(C[pool].values()), 'uses,', len(N), 'not joined yet')
        if not N: continue
        q = f'''The sound list of a painted 2D fantasy game (one name = one recording). While reading thousands of pictures an AI asked for the new names below; the number is how often. Tidy them.
For every new name give the final name:
- the name of the LIST that a player would accept as the same sound, or as near enough at a glance; prefer this strongly for names asked for once or twice;
- else a new final name: short, plain, what is heard, in the style of the list, general enough to serve several pictures. Give all new names that mean about the same sound the same final name. A new final name is worth it only when together about {RARE} or more ask for it, or when no listed sound comes anywhere near.
Never a noise of a human mouth or throat: send those to "".

Answer with only one JSON list: {{"new": "<the new name exactly>", "final": "<final name>", "group": "<for a final name that is not in the LIST: the group it joins, one of: {' | '.join(lists)}; else empty>"}}

LIST
''' + '\n'.join(f'  {g}: ' + '; '.join(v) for g, v in lists.items()) + '\n\nNEW NAMES\n' + '\n'.join(f'{k} ({n})' for k, n in N)
        a, usd = p.r.call(q, 'medium'); a = {x['new']: x for x in a}; miss = [k for k, _ in N if k not in a]; print('answered', len(a), 'missing', miss[:8], round(usd, 2), 'USD'); flat = {y for v in lists.values() for y in v}; U = collections.Counter()
        for k, n in N:
            if k not in a: continue
            f, g = a[k]['final'].strip(), a[k].get('group', '')
            if f and f not in flat and g not in lists: print('no group', a[k]); continue
            J[pool][k] = f; U[f] += n
            if f and f not in flat and f not in G[pool].setdefault(g, []): G[pool][g].append(f)
        new = [(f, n) for f, n in U.most_common() if f and f not in flat]; print(len(new), 'new list names:', '; '.join(f'{f} {n}' for f, n in new))
    json.dump(J, open(H + '/raw/joined.json', 'w'), indent=0); json.dump(G, open(H + '/grown.json', 'w'), indent=1)
