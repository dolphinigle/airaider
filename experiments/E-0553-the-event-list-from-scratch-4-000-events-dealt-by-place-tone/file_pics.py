"""Accepted pictures into the final set (as tiers4_file.py): python3 file_pics.py FOLDER MARK, e.g. raw/tiers/two/ tiers ; raw/memories/ memories"""
import fcntl, glob, json, os, shutil, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
B = '/mnt/work/airaider-events/'; hold = open(B + 'lock', 'a'); fcntl.flock(hold, fcntl.LOCK_EX | fcntl.LOCK_NB); R, mark = sys.argv[1:3]
F = 'table/art/drawn.json'; D = json.load(open(F)); S = {f"{e['id']}-{c['v']}" for f in ('four', 'one', 'fame') for l in open(f'table/final/{f}.jsonl') for e in [json.loads(l)] for c in e.get('cards') or [] if 'v' in c}
def one(p):
    i = os.path.basename(p)[:-4]; assert i in S, i
    m = Image.open(p); m.save(f'{B}pics/{i}.webp', 'WEBP', quality=95, method=4); assert Image.open(f'{B}pics/{i}.webp').size == m.size; shutil.copy2(f'{R}prompts/{i}.txt', f'{B}prompts/{i}.txt'); return i
with ThreadPoolExecutor(3) as ex: done = list(ex.map(one, sorted(glob.glob(R + 'pics/*.png'))))
for i in done: D[i] = mark
json.dump(D, open(F, 'w'), indent=1); print(len(done), 'filed,', len(D), 'marked')
