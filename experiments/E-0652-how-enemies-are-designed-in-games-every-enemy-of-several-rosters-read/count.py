"""E-0652 step 4: the shares. python3 -B count.py"""
import collections, json, os, re
C = collections.Counter; os.chdir(os.path.dirname(os.path.abspath(__file__))); L = {x['id']: x for x in json.load(open('raw/list.json'))}
rd = lambda s: {x['id']: x for x in map(json.loads, open(f'raw/read-{s}.jsonl'))} if os.path.exists(f'raw/read-{s}.jsonl') else {}
A = {i: {**x, 'game': L[i]['game'].replace(' II', ''), 'name': L[i]['name'], 'rank': L[i]['rank']} for i, x in rd('main').items() if i in L and not re.search(r'\(Darkest Dungeon( II)?\)$|^List|images?$', L[i]['name']) or i in L and L[i]['game'] not in ('Darkest Dungeon', 'Darkest Dungeon II')}
R = list(A.values()); PEOPLE = ('human', 'beast person', 'monster person')
def show(t, R, f, by='game', order=None):
    print(f'\n{t}'); G = list(dict.fromkeys(sorted(r[by] for r in R))); K = order or [k for k, _ in C(r[f] for r in R if r[f]).most_common()]; print(f'{"":17}{"n":>5} ' + ''.join(f'{k[:11]:>12}' for k in K))
    for g in G + ['ALL']: X = [r for r in R if (g == 'ALL' or r[by] == g) and r[f]]; c = C(r[f] for r in X); print(f'{g[:16]:17}{len(X):5} ' + ''.join(f'{100 * c[k] / max(1, len(X)):11.0f}%' for k in K))
if __name__ == '__main__':
    P = [r for r in R if r['kind'] in PEOPLE]; M = [r for r in R if r['kind'] not in PEOPLE]; print(len(R), 'read,', len(P), 'person-shaped,', len(M), 'not')
    show('KIND', R, 'kind'); show('LOOK, person-shaped', P, 'look'); show('SECOND LOOK, person-shaped', P, 'also'); show('LOOK, not person-shaped', M, 'look'); show('SEX, person-shaped', P, 'sex'); show('POSE', R, 'pose'); show('POSE by look', R, 'pose', 'look'); show('BUILD, men', [r for r in P if r['sex'] == 'male'], 'build'); show('BUILD, women', [r for r in P if r['sex'] == 'female'], 'build'); show('SKIN, person-shaped', P, 'skin'); show('EYES', R, 'eyes'); show('ROLE', R, 'role')
    show('LOOK by rank', R, 'look', 'rank'); show('KIND by rank', R, 'kind', 'rank'); show('POSE by rank', R, 'pose', 'rank'); show('BUILD by rank', R, 'build', 'rank')
    hot = [r for r in R if 'hot' in (r['look'], r['also'])]; print('\nhot at all:', len(hot), C(r['game'] for r in hot), C(r['sex'] for r in hot))
    B = rd('again'); S = [i for i in B if i in A]; print('\nagain', len(S), {k: round(100 * sum(A[i][k] == B[i][k] for i in S) / max(1, len(S))) for k in ('kind', 'sex', 'look', 'pose', 'eyes', 'build', 'skin', 'role')}, 'look in either of the two', round(100 * sum(A[i]['look'] in (B[i]['look'], B[i]['also']) for i in S) / max(1, len(S))))
