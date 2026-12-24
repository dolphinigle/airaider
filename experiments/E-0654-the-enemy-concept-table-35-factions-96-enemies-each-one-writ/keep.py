"""the enemies drawn for good: python3 -B keep.py -> drawn.json (tables 1 to 4 of each) and /mnt/work/airaider-enemies-v6/{splash,sheet}/ID.png. Later rounds skip these ids."""
import json, os, shutil
H = os.path.dirname(os.path.abspath(__file__)); P = '/mnt/work/airaider-splash/pages/enemy2'; O = '/mnt/work/airaider-enemies-v6'
def rows():
    o = {}
    for d in ('pilot', 'pilot-dead', 'pilot-types'):
        T = {k: {x['id']: x for x in json.load(open(f'{H}/{d}/table/{k}.json'))} for k in ('concept', 'splash', 'sprite', 'art')}
        for i, x in T['concept'].items():
            if d != 'pilot-types' and x['faction'] == 'Zombies' or d == 'pilot' and x['faction'] == 'Ghosts': continue   # turned down by the designer
            o[i] = {'round': d, 'concept': x, **{k: {a: b for a, b in T[k][i].items() if a != 'id'} for k in ('splash', 'sprite', 'art')}}
    return o
if __name__ == '__main__':
    R = rows(); json.dump(R, open(H + '/drawn.json', 'w'), indent=1, ensure_ascii=False)
    for k in ('splash', 'sheet'):
        os.makedirs(f'{O}/{k}', exist_ok=True)
        for i, x in R.items(): shutil.copy2(f"{P}{x['round'][5:]}/out/{k}-{i}.png", f'{O}/{k}/{i}.png')
    print(len(R), 'drawn,', len({x['concept']['faction'] for x in R.values()}), 'types')
