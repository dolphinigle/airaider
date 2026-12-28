"""Accepted pilot pictures into the final set, as lands_file.py does: python3 pilot_file.py FOLDER(raw/..) MARK ID.. -> /mnt/work/airaider-events/pics/ID.webp (quality 95, full size), the prompt beside, MARK in table/art/drawn.json. A picture already filed is never overwritten."""
import fcntl, json, os, shutil, sys
from PIL import Image
B = '/mnt/work/airaider-events/'; hold = open(B + 'lock', 'a'); fcntl.flock(hold, fcntl.LOCK_EX | fcntl.LOCK_NB); src, mark, *I = sys.argv[1:]; F = 'table/art/drawn.json'; D = json.load(open(F))
final = {f"{e['id']}-{k + 1}" for f in ('four', 'one') for e in map(json.loads, open(f'table/final/{f}.jsonl')) for k in range(len(e['cards']))}
for i in I:
    assert i in final and i not in D and not os.path.exists(f'{B}pics/{i}.webp'), i
    m = Image.open(f'{src}/pics/{i}.png'); m.save(f'{B}pics/{i}.webp', 'WEBP', quality=95, method=4); assert Image.open(f'{B}pics/{i}.webp').size == m.size; shutil.copy2(f'{src}/prompts/{i}.txt', f'{B}prompts/{i}.txt'); D[i] = mark
json.dump(D, open(F, 'w'), indent=1); print(len(I), 'filed,', len(D), 'marked')
