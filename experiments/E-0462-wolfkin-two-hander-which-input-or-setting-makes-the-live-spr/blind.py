"""E-0462: the blind Haiku material, face crops (art/face-*.png) under random labels. Keys in key.json (never shown to the judges).
  pairs/pNN/{X,Y}.png + R.png   the B=transparent vs B=opaque output of the same P,T,S and sample, in random order; R the in-game
                                art's source sheet (E-0213 wolf4) idle face
  rank-a/, rank-b/              sample 1's eight B=transparent cells, then the eight B=opaque cells, each under shuffled letters, + R
  python3 blind.py"""
import glob, json, os, random, shutil, itertools
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
rng = random.Random(4621)
B = 'raw/blind'; shutil.rmtree(B, ignore_errors=True)
key = {'pairs': {}, 'rank-a': {}, 'rank-b': {}}
R = 'art/face-ref-wolf4.png'
pairs = []
for P, T, S in itertools.product(('old', 'live'), ('mag', 'tr'), ('mag', 'tr')):
    for n in (1, 2, 3):
        a, b = f'P_{P}-T_{T}-S_{S}-B_tr-{n}', f'P_{P}-T_{T}-S_{S}-B_op-{n}'
        if os.path.exists(f'art/face-{a}.png') and os.path.exists(f'art/face-{b}.png'): pairs.append((a, b))
rng.shuffle(pairs)
for i, (a, b) in enumerate(pairs):
    d = f'{B}/pairs/p{i:02d}'; os.makedirs(d)
    x, y = (a, b) if rng.random() < 0.5 else (b, a)
    shutil.copy(f'art/face-{x}.png', f'{d}/X.png'); shutil.copy(f'art/face-{y}.png', f'{d}/Y.png'); shutil.copy(R, f'{d}/R.png')
    key['pairs'][f'p{i:02d}'] = {'X': x, 'Y': y}
for g, bg in (('rank-a', 'tr'), ('rank-b', 'op')):
    ids = [f'P_{P}-T_{T}-S_{S}-B_{bg}-1' for P, T, S in itertools.product(('old', 'live'), ('mag', 'tr'), ('mag', 'tr'))]
    rng.shuffle(ids); letters = list('CDFHJKMN'); os.makedirs(f'{B}/{g}')
    for L, id_ in zip(letters, ids): shutil.copy(f'art/face-{id_}.png', f'{B}/{g}/{L}.png'); key[g][L] = id_
    shutil.copy(R, f'{B}/{g}/R.png')
json.dump(key, open('key.json', 'w'), indent=1)
print(len(pairs), 'pairs')
