"""the enemies drawn for good: python3 -B keep.py -> drawn.json (tables 1 to 4 of each) and /mnt/work/airaider-enemies-v6/{splash,sheet}/ID.png. Later rounds skip these ids."""
import json, os, shutil
H = os.path.dirname(os.path.abspath(__file__)); P = '/mnt/work/airaider-splash/pages/enemy2'; O = '/mnt/work/airaider-enemies-v6'
NO = {('pilot', 'Ghosts'), ('pilot', 'Zombies'), ('pilot-dead', 'Zombies'), ('pilot', 'Gargoyles'), ('pilot', 'Eldritch'), ('pilot-types', 'Plants'), ('pilot-types', 'Golems')}   # turned down by the designer
SPLASH = {'pilot-poses', 'pilot-splash', 'pilot-one'}   # accepted with the splash alone; take it out once their tables 3 and 4 and sheets are there
def rows():
    o = {}
    for d in ('pilot', 'pilot-dead', 'pilot-types', 'pilot-kinds', 'pilot-again', 'pilot-four', 'pilot-poses', 'pilot-sheets', 'pilot-three', 'pilot-splash', 'pilot-one'):
        only = d in SPLASH; T = {k: {} if only and k in ('sprite', 'art') else {x['id']: x for x in json.load(open(f'{H}/{d}/table/{k}.json'))} for k in ('concept', 'splash', 'sprite', 'art')}
        for i, x in T['concept'].items():
            if (d, x['faction']) in NO: continue
            if not only and not os.path.exists(f"{P}{d[5:]}/out/sheet-{x['id']}.png"): print('no sheet yet', x['id']); continue
            o[i] = {'round': d, 'concept': x, **{k: {a: b for a, b in T[k][i].items() if a != 'id'} if T[k] else {} for k in ('splash', 'sprite', 'art')}}
    for i, v in json.load(open(H + '/rewritten.json')).items(): [o.pop(f'{i}-{k}', None) for k in v if o.get(f'{i}-{k}', {}).get('round') != 'pilot-one']   # written again (redo.py)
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
    R = later(rows()); json.dump(R, open(H + '/drawn.json', 'w'), indent=1, ensure_ascii=False)
    for k in ('splash', 'sheet'):
        os.makedirs(f'{O}/{k}', exist_ok=True)
        for i, x in R.items():
            if k == 'splash' or x['art']: shutil.copy2(f"{P}{(k == 'sheet' and x.get('sheet') or x['round'])[5:]}/out/{k}-{i}.png", f'{O}/{k}/{i}.png')
    import faction as F   # the table holds an enemy as it was drawn
    for y in F.E.DATA:
        T = F.J(f"{H}/table/{y['id']}.json"); c = 0
        for x in T:
            if (q := R.get(f"{y['id']}-{x['id']}")):
                for k in x:
                    if k not in ('id', 'member') and x[k] != q['concept'][k]: print('table:', y['id'], x['id'], k, '|', x[k], '->', q['concept'][k]); x[k] = q['concept'][k]; c = 1
                q['concept']['member'] = x['member']
        if c: F.save(T, f"table/{y['id']}.json")
    json.dump(R, open(H + '/drawn.json', 'w'), indent=1, ensure_ascii=False)
    for k in ('splash', 'sheet'):
        for p in os.listdir(f'{O}/{k}'):
            if p[:-4] not in R or (k == 'sheet' and not R[p[:-4]]['art']): os.makedirs(P + '/turned-down', exist_ok=True); shutil.move(f'{O}/{k}/{p}', f'{P}/turned-down/{k}-{p}')
    print(len(R), 'drawn,', len({x['concept']['faction'] for x in R.values()}), 'types')
