# Is the set whole? Lists every cut picture the game needs and what is missing; writes set.json (path: width, height), the list for the game.  python3 whole.py
import json, os, shutil
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); E = {e['id']: e for e in json.load(open(H + '/entries.json'))}; need = []
ks = [t['kind'] for t in json.load(open(H + '/table.json'))]
for K in ks:
    k = K.lower().replace(' ', '-')
    if not os.path.exists(f'{H}/raw/open/{k}-seat.webp') and os.path.exists(f'{H}/raw/open/{k}-4-seat.webp'): shutil.copy(f'{H}/raw/open/{k}-4-seat.webp', f'{H}/raw/open/{k}-seat.webp') # the pilot drew a seat a star: one serves all
    if K != 'Melee': need.append(f'raw/open/{k}-seat.webp') # Melee: the planted greatsword is its thing-sitting
    for s in (2, 3, 4, 5):
        need += [f'raw/cut/{k}-{s}-{v}.webp' for v in ('standing', 'sitting', 'caged', 'tied')] + [f'raw/open/{k}-{s}-{p}.webp' for p in ('fly-standing', 'fly-sitting', 'cloth', 'burst', 'snap')]
        need += [f'raw/open/{k}-{s}-thing-{v}.webp' for v in ('standing', 'sitting') if E[f'{k}-{s}-{v}'].get('back')]
need += [f'raw/open/relics-{s}-{p}.webp' for s in (2, 3, 4, 5) for p in ('cloth-wrapped', 'cloth-veiled', 'ties', 'pillar')]
miss = [n for n in need if not os.path.exists(f'{H}/{n}')]; print(len(need), 'needed,', len(miss), 'missing', miss[:40])
S = {n[4:]: Image.open(f'{H}/{n}').size for n in need if n not in miss}; json.dump(S, open(H + '/set.json', 'w'), indent=0)
small = [(n, z) for n, z in S.items() if min(z) < 60]; print('very small:', small[:20]); print('MB', round(sum(os.path.getsize(f'{H}/raw/{n}') for n in S) / 1e6, 1))
