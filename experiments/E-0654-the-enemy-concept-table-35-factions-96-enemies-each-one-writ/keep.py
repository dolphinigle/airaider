"""the enemies drawn for good: python3 -B keep.py -> drawn/ (tables 1 to 4 of each) and /mnt/work/airaider-enemies-v6/{splash,sheet}/ID.png. Later rounds skip these ids.
What drawn/ holds stays: the first rounds' own pictures went to the archive on 2026-12-26 (set v6-trial-pages), and /mnt/work/airaider-enemies-v6 has the accepted ones. Only new pictures are added."""
import filecmp, json, os, shutil
H = os.path.dirname(os.path.abspath(__file__)); P = '/mnt/work/airaider-splash/pages/enemy2'; O = '/mnt/work/airaider-enemies-v6'
def rows():
    o = __import__('drawn').load(); gone = [i for i in o if not any(os.path.exists(f'{O}/splash/{i}.{e}') for e in ('png', 'webp'))]; assert not gone, ('accepted pictures are missing', gone[:5])
    for d in ('pilot-fae', 'pilot-fae2', 'pilot-fae3'):   # accepted with the splash alone (D-1103 point 2735)
        T = {k: {x['id']: x for x in json.load(open(f'{H}/{d}/table/{k}.json'))} for k in ('concept', 'splash')}
        for i, x in T['concept'].items(): o.setdefault(i, {'round': d, 'concept': x, 'splash': {a: b for a, b in T['splash'][i].items() if a != 'id'}, 'sprite': {}, 'art': {}})
    return o
def later(o):
    """what rest.py made ready and somebody drew (enemy2-rest), and the sample sheets of pilot-one: the texts are the tables' own"""
    import twenty as T
    for t in T.E.DATA:
        k = t['id']; X = {f: {x['id']: x for x in json.load(open(f'{H}/{f}/{k}.json'))} for f in ('table', 'splash', 'sprite', 'art')}; row = lambda f, j: {a: b for a, b in X[f][j].items() if a != 'id'}
        for j, x in X['table'].items():
            i = f'{k}-{j}'; s = f'{P}-rest/out/splash-{i}.png'
            if i not in o and os.path.isfile(s) and not os.path.islink(s): o[i] = {'round': 'pilot-rest', 'concept': T.row(k, x), 'splash': row('splash', j), 'sprite': {}, 'art': {}}
            if i in o and not o[i]['art'] and (r := next((r for r in ('rest', 'one') if os.path.isfile(f'{P}-{r}/out/sheet-{i}.png')), None)): o[i].update(sprite=row('sprite', j), art=row('art', j), sheet='pilot-' + r)
    return o
if __name__ == '__main__':
    R = later(rows()); __import__('drawn').save(R); away = []
    for k in ('splash', 'sheet'):
        os.makedirs(f'{O}/{k}', exist_ok=True)
        for i, x in R.items():
            q = f"{P}{(k == 'sheet' and x.get('sheet') or x['round'])[5:]}/out/{k}-{i}.png"
            if (k == 'splash' or x['art']) and not any(os.path.exists(f'{O}/{k}/{i}.{e}') for e in ('png', 'webp')):
                if os.path.isfile(q): shutil.copy2(q, f'{O}/{k}/{i}.png')
                else: away.append(i)   # only in Google Drive since 31 December 2026 (docs/archive.md: v6-enemies-png and its two mended sets)
            f = f'{O}/{k}/{i}.png'   # drawn again after it was kept: the newer one goes in (48 mended sheets were missed until 2026-12-30)
            if os.path.isfile(q) and os.path.isfile(f) and os.path.getmtime(q) > os.path.getmtime(f) and not filecmp.cmp(q, f, False): shutil.copy2(q, f + '.tmp'); os.replace(f + '.tmp', f)
    import faction as F   # the table holds an enemy as it was drawn
    for y in F.E.DATA:
        T = F.J(f"{H}/table/{y['id']}.json"); c = 0
        for x in T:
            if (q := R.get(f"{y['id']}-{x['id']}")):
                for k in x:
                    if k not in ('id', 'member') and x[k] != q['concept'][k]: print('table:', y['id'], x['id'], k, '|', x[k], '->', q['concept'][k]); x[k] = q['concept'][k]; c = 1
                q['concept']['member'] = x['member']
        if c: F.save(T, f"table/{y['id']}.json")
    __import__('drawn').save(R)
    print(len(R), 'drawn,', len({x['concept']['faction'] for x in R.values()}), 'types;', len(away), 'sheets only in Google Drive')
