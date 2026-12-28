"""The accepted Beast Handler pictures into the final set (as lands_file.py): python3 beast_file.py ID.. (none: all of them)"""
import fcntl, json, os, shutil, sys
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
B = '/mnt/work/airaider-events/'; hold = open(B + 'lock', 'a'); fcntl.flock(hold, fcntl.LOCK_EX | fcntl.LOCK_NB); F = 'table/art/drawn.json'; D = json.load(open(F)); final = {json.loads(l)['id'] for l in open('table/final/four.jsonl')}
def one(i):
    assert i.rsplit('-', 1)[0] in final, i
    m = Image.open(f'raw/beast/pics/{i}.png'); m.save(f'{B}pics/{i}.webp', 'WEBP', quality=95, method=4); assert Image.open(f'{B}pics/{i}.webp').size == m.size; shutil.copy2(f'raw/beast/prompts/{i}.txt', f'{B}prompts/{i}.txt'); return i
with ThreadPoolExecutor(3) as ex: done = list(ex.map(one, sys.argv[1:] or [json.loads(l)['id'] for l in open('table/art/beast.jsonl')]))
for i in done: D[i] = 'beast'
json.dump(D, open(F, 'w'), indent=1); print(len(done), 'filed,', len(D), 'marked')
