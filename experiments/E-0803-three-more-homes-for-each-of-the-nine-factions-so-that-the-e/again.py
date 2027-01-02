"""again.py <id> ...: puts a picture with a clear fault and its look into raw/old/ (as <id>-a, then -b), so that draw.py paints it afresh"""
import pathlib, sys
r = pathlib.Path(__file__).resolve().parent / 'raw'; (r / 'old').mkdir(exist_ok=True)
for i in sys.argv[1:]:
    n = next(x for x in 'abcdef' if not (r / f'old/{i}-{x}.png').exists()); (r / f'pics/{i}.png').rename(r / f'old/{i}-{n}.png')
    for p in (r / f'look/{i}.txt',):
        if p.exists(): p.rename(r / f'old/{i}-{n}.txt')
