"""The accepted pictures of the new dispositions' events into the final set: python3 dispo_file.py (raw/dispo/pics -> airaider-events/pics as WebP, marked `dispo` in drawn.json)"""
import glob, json, os, re, shutil
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
B = '/mnt/work/airaider-events/'; F = 'table/art/drawn.json'; R = 'raw/dispo/'; OLD = {'e5759-3': 'dProtector-3', 'e5760-4': 'dSnitch-4', 'e5761-3': 'dOathbound-3', 'e5762-3': 'dRepentant-3', 'e5763-4': 'dSeasoned-4'}
S = {f"{e['id']}-{k}" for f in ('new', 'newsmall') for e in map(json.loads, open(f'table/dispo/{f}.jsonl')) for k, c in enumerate(e['cards'], 1)}
def one(p):
    i = os.path.basename(p)[:-4]; assert i in S, i; m = Image.open(p); assert m.size == (1536, 1024), i; w = f'{B}pics/{i}.webp'; m.save(w + '.part', 'WEBP', quality=95, method=4); os.replace(w + '.part', w); shutil.copy2(f'{R}prompts/{OLD.get(i, i)}.txt', f'{B}prompts/{i}.txt'); return i
with ThreadPoolExecutor(3) as ex: done = list(ex.map(one, [p for p in sorted(glob.glob(R + 'pics/*.png')) if re.fullmatch(r'[en]\d{4}-\d\.png', os.path.basename(p))]))
D = json.load(open(F)); D.update({i: 'dispo' for i in done}); open(F + '.tmp', 'w').write(json.dumps(D, indent=1)); os.replace(F + '.tmp', F); print(len(done), 'filed,', len(D), 'marked')
