"""The land and region events' pictures into the final set (as take_in.py does for the bulk run): /mnt/work/airaider-events/pics/STORY.webp (quality 95, full size), the prompt beside, the mark "lands" in table/art/drawn.json. python3 lands_file.py"""
import fcntl, json, os, shutil
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
B = '/mnt/work/airaider-events/'; hold = open(B + 'lock', 'a'); fcntl.flock(hold, fcntl.LOCK_EX | fcntl.LOCK_NB)
I = [json.loads(l)['id'] for t in ('l03', 'lands65') for l in open(f'table/art/{t}.jsonl')]; F = 'table/art/drawn.json'; D = json.load(open(F)); final = {json.loads(l)['id'] for l in open('table/final/four.jsonl')}
def one(i):
    assert i.rsplit('-', 1)[0] in final, i
    m = Image.open(f'raw/lands/pics/{i}.png'); m.save(f'{B}pics/{i}.webp', 'WEBP', quality=95, method=4); assert Image.open(f'{B}pics/{i}.webp').size == m.size; shutil.copy2(f'raw/lands/prompts/{i}.txt', f'{B}prompts/{i}.txt'); return i
with ThreadPoolExecutor(3) as ex: done = list(ex.map(one, I))
for i in done: D[i] = 'lands'
json.dump(D, open(F, 'w'), indent=1); print(len(done), 'filed,', len(D), 'marked')
