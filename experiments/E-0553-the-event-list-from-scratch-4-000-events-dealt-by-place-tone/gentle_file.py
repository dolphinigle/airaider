"""The old pictures of the stories written anew and of the events taken out go to airaider-events/taken-out/cruel-2026-12/ (moved, nothing deleted; "the image cannot be reused"), and new pictures are filed under their story's id. Safe to run twice.
python3 gentle_file.py old ; python3 gentle_file.py new ID..   (raw/gentle/pics/ID.png -> pics/ID.webp, drawn.json, table/cruel/drawn-new.json)"""
import json, os, shutil, sys
from PIL import Image
B = '/mnt/work/airaider-events/'; OUT = B + 'taken-out/cruel-2026-12/'; F = 'table/art/drawn.json'; Q = 'table/cruel/drawn-new.json'; J = lambda f, d=None: json.load(open(f)) if os.path.exists(f) else d
def save(f, x): open(f + '.tmp', 'w').write(json.dumps(x, indent=1)); os.replace(f + '.tmp', f)
def old():
    new = set(J(Q, [])); D = J(F); L = {json.loads(l)['id']: json.loads(l) for f in ('four', 'one') for l in open(f'table/final/{f}.jsonl')}; live = {f"{e['id']}-{c.get('v') or k}": c for e in L.values() for k, c in enumerate(e['cards'], 1)}; os.makedirs(OUT + 'prompts', exist_ok=True); n = 0
    X = J('table/cruel/changes.json'); ids = {i for i, c in live.items() if 'new' in c} | set(X['lost']) | set(X['good']) | {f'n0062-{k}' for k in range(1, 21)} | {f'e4703-{k}' for k in range(1, 5)}; ids -= new
    a, b = B + 'pics/e4703-4.webp', B + 'pics/e2450-4.webp'
    if os.path.exists(a): os.path.exists(b) and shutil.move(b, OUT + 'e2450-4.webp'); shutil.copy2(a, b); shutil.copy2(B + 'prompts/e4703-4.txt', B + 'prompts/e2450-4.txt'); D['e2450-4'] = D.get('e4703-4', 'cruel')  # Chained to the Post kept its picture
    ids.discard('e2450-4')
    for i in sorted(ids):
        if os.path.exists(B + f'pics/{i}.webp'): shutil.move(B + f'pics/{i}.webp', OUT + i + '.webp'); n += 1
        if os.path.exists(B + f'prompts/{i}.txt'): shutil.move(B + f'prompts/{i}.txt', OUT + f'prompts/{i}.txt')
        D.pop(i, None)
    save(F, D); print('old pictures moved', n, '; in the set', len(D)); print('live stories marked drawn without a file', [i for i in D if i in live and not os.path.exists(B + f'pics/{i}.webp')][:9])
def new(*ids):
    D = J(F); N = set(J(Q, []))
    for i in ids:
        m = Image.open(f'raw/gentle/pics/{i}.png'); m.load(); assert m.size == (1536, 1024); m.save(B + f'pics/{i}.webp', 'WEBP', quality=95, method=4); shutil.copy2(f'raw/gentle/prompts/{i}.txt', B + f'prompts/{i}.txt'); D[i] = 'gentle'; N.add(i)
    save(F, D); save(Q, sorted(N)); print('filed', len(ids))
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])
