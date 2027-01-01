"""The accepted RPG pictures as WebP 95 into airaider-events/pics with their prompts, and into table/art/drawn.json ('rpg'): nice python3 rpg_file.py (ids of raw/rest/rpg-show.json; only new or redrawn ones). Then python3 rpg_in.py takes the `new` marks away. D-1103 point 4334"""
import json, os, shutil
from multiprocessing import Pool
from PIL import Image
B = '/mnt/work/airaider-events/'; O = 'raw/gentle/pics/'; F = 'table/art/drawn.json'
def one(i):
    p, w = f'{O}{i}.png', f'{B}pics/{i}.webp'
    if os.path.exists(w) and os.path.getmtime(w) > os.path.getmtime(p): return 0
    m = Image.open(p).convert('RGB'); m = m if m.size == (1536, 1024) else m.resize((1536, 1024), Image.LANCZOS)
    m.save(w + '.tmp', 'WEBP', quality=95, method=4); os.replace(w + '.tmp', w); shutil.copy2(f'raw/gentle/prompts/{i}.txt', f'{B}prompts/{i}.txt'); return 1
if __name__ == '__main__':
    L = [i for i in json.load(open('raw/rest/rpg-show.json')) if 'e8204' <= i[:5] <= 'e8295']
    with Pool(2) as p: n = sum(p.map(one, L))
    D = json.load(open(F)); D.update({i: 'rpg' for i in L}); open(F + '.rpg', 'w').write(json.dumps(D, indent=1)); os.replace(F + '.rpg', F); print(len(L), 'pictures,', n, 'filed now')
