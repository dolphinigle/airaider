# Builds the subtypes page in raw/page/ from page.html, table.txt, E-0657's ninety samples and this experiment's cut pictures. Usage: page.py
import glob, json, os, re, shutil, sys
H = os.path.dirname(os.path.abspath(__file__)); G = glob.glob(H + '/../E-0657-*')[0]; sys.path[:0] = [H, G]
import count, sheets
O = H + '/raw/page'; os.makedirs(O + '/pics', exist_ok=True)
slug = lambda s: re.sub('[^a-z0-9]+', '-', s.lower().replace("'", ''))
old = {x[0]: f'{G}/raw/art/rel-{t.lower()}-{i}.webp' for t, v in sheets.T.items() for i, x in enumerate(v)}
ren = {'Moonstone Necklace': 'Necklace', 'Lavender Bundle': 'Dried Herbs', 'Stag Tapestry': 'Tapestry'}  # samples under their new names
D = []
for t, k, n, d in count.load():
    f = f'{H}/raw/art/{slug(n)}.webp'; f = f if os.path.exists(f) else old.get(ren.get(n, n)); p = ''
    if f: p = f'pics/{slug(n)}.webp'; shutil.copy(f, f'{O}/{p}')
    D.append([t, k, n, d, p])
with open(O + '/subtypes.json', 'w') as f: json.dump(D, f, ensure_ascii=False)
import base64
with open(O + '/pics.json', 'w') as f: json.dump({r[4]: 'data:image/webp;base64,' + base64.b64encode(open(f'{O}/{r[4]}', 'rb').read()).decode() for r in D if r[4]}, f)  # one file to send
shutil.copy(H + '/page.html', O + '/index.html')
print(len(D), 'subtypes,', sum(bool(r[4]) for r in D), 'with a picture,', sum(os.path.getsize(f) for f in glob.glob(O + '/pics/*')) // 1024, 'KB')
