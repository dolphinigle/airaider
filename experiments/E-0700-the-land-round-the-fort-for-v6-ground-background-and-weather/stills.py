"""python3 stills.py <page folder> <whole.png> <name> ...pairs   a country's three pictures for its tab: the whole, with the fort, at the Gate (the fort at its fixed place, 769 and 1167)"""
import os, sys, shutil, subprocess; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
O = sys.argv[1]; E = {**os.environ, 'FIX': '1'}
def one(j):
    f, n = j; Image.open(f).convert('RGB').save(f'{O}/{n}.jpg', quality=90); r = []
    for s, p in (('fort', 'standin.py'), ('gate', 'gatewhole.py')): t = f'raw/pics/st-{n}-{s}.jpg'; r.append(subprocess.run(['python3', p, f, t], env=E, capture_output=True, text=True).stderr[-300:]); shutil.copy(t, f'{O}/{n}-{s}.jpg')
    return n, r
with T(4) as e: [print(*x) for x in e.map(one, list(zip(sys.argv[2::2], sys.argv[3::2])))]
