# Is the set whole? Lists every cut picture the game needs and what is missing; writes set.json (path: width, height), the list for the game.  python3 whole.py
import glob, json, os, re, shutil
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); E = {e['id']: e for e in json.load(open(H + '/entries.json'))}; need = []
ks = [t['kind'] for t in json.load(open(H + '/table.json'))]
for K in ks:
    k = K.lower().replace(' ', '-')
    if not os.path.exists(f'{H}/raw/open/{k}-seat.webp') and os.path.exists(f'{H}/raw/open/{k}-4-seat.webp'): shutil.copy(f'{H}/raw/open/{k}-4-seat.webp', f'{H}/raw/open/{k}-seat.webp') # the pilot drew a seat a star: one serves all
    if K != 'Melee': need.append(f'raw/open/{k}-seat.webp') # Melee: the planted greatsword is its thing-sitting
    need += [f'raw/cut/{k}-1-{v}.webp' for v in ('standing', 'sitting', 'caged', 'tied')] + [f'raw/open/{k}-1-{p}.webp' for p in ('fly-standing', 'fly-sitting', 'cloth')] # 1 star: the 2-star picture with a grey hem; what has no hem is the 2-star file
    for s in (2, 3, 4, 5):
        need += [f'raw/cut/{k}-{s}-{v}.webp' for v in ('standing', 'sitting', 'caged', 'tied')] + [f'raw/open/{k}-{s}-{p}.webp' for p in ('fly-standing', 'fly-sitting', 'cloth', 'burst', 'snap')]
        need += [f'raw/open/{k}-{s}-thing-{v}.webp' for v in ('standing', 'sitting') if E[f'{k}-{s}-{v}'].get('back')]
need += ['raw/open/relics-1-cloth-wrapped.webp']
for s in (1, 2, 3, 4, 5): # the covered relics themselves are E-0650's accepted ones
    for v, o in (('wrapped', 'bundle'), ('veiled', 'veil'))[:1 if s == 1 else 2]:
        f = f'{H}/raw/cut/relics-{s}-{v}.webp'; os.path.exists(f) or shutil.copy(glob.glob(f'{H}/../E-0650-*/mock/art/r-{o}-{s}.webp')[0], f); need.append(f'raw/cut/relics-{s}-{v}.webp')
need += [f'raw/open/relics-{s}-{p}.webp' for s in (2, 3, 4, 5) for p in ('cloth-wrapped', 'cloth-veiled', 'ties', 'pillar')]
miss = [n for n in need if not os.path.exists(f'{H}/{n}')]; print(len(need), 'needed,', len(miss), 'missing', miss[:40])
S = {n[4:]: Image.open(f'{H}/{n}').size for n in need if n not in miss}; P = {}
for l in open(H + '/raw/logs/recut-cov.txt'): # a grown person's height in px on each cover sheet: draw a cover at (your person's height / this)
    sh = l.split()[0]; k, v = sh.rsplit('-', 1); h = [float(x) for x in re.findall(r'\(([\d.]+), ', l)]; P[sh] = round(sum(S[f'cut/{k}-{s}-{v}.webp'][1] / x for s, x in zip((2, 3, 4, 5), h)) / 4)
# each seat's width / the 3-star sitter's, picked by two Haiku readers from seatsize.py's sheets (they differ most on alchemy and artistry); written out as its height / a person's
SEAT = {'alchemy': 0.61, 'animal-handling': 0.69, 'artistry': 0.57, 'athletics': 0.8, 'catfolk': 0.95, 'cooking': 0.65, 'crafting': 0.76, 'doctor': 0.61, 'dragonkin': 1.02, 'eastern-human': 1.02, 'elf': 0.88, 'intimidation': 0.76, 'leadership': 0.95, 'lore': 0.8, 'magic': 0.54, 'mining': 0.57, 'nature': 0.69, 'negotiation': 0.5, 'northern-human': 0.88, 'orc': 0.54, 'plain': 0.65, 'ranged': 1.02, 'roguery': 0.84, 'smithing': 0.42, 'southern-human': 1.02, 'spirit': 0.88, 'survival': 1.11, 'tailoring': 0.95, 'western-human': 0.95, 'wolfkin': 0.99}
Z = {k: round(w * S[f'cut/{k}-3-sitting.webp'][0] * S[f'open/{k}-seat.webp'][1] / S[f'open/{k}-seat.webp'][0] / P[k + '-sitting'], 2) for k, w in SEAT.items()}
json.dump({'person': P, 'seat': Z, 'size': S}, open(H + '/set.json', 'w'), separators=(',', ':'))
small = [(n, z) for n, z in S.items() if min(z) < 60]; print('very small:', small[:20]); print('MB', round(sum(os.path.getsize(f'{H}/raw/{n}') for n in S) / 1e6, 1))
