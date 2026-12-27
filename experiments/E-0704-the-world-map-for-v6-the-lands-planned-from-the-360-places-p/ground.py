"""ground.py: the traced outlines raw/look-r/ct/*.poly (pixels of the close ups, view.json) -> ground.txt (map units), read by places.py"""
import json, glob, os
V = json.load(open('raw/look-r/ct/view.json')); o = []
for f in sorted(glob.glob('raw/look-r/ct/*.poly')):
    k = os.path.basename(f)[:-5]; x0, y0, s = V[k]
    for l in open(f):
        c = [q.strip() for q in l.split('|')]
        if len(c) > 1 and (c[0].isdigit() or c[0].startswith('CITY')): o.append(('CITY ' + k if c[0].startswith('CITY') else c[0]) + ' | ' + ' '.join(f"{int(x0 * 25) / 25 + float(q.split(',')[0]) / s:.2f},{int(y0 * 25) / 25 + float(q.split(',')[1]) / s:.2f}" for q in c[1].split()) + ' | ' + (c[2] if len(c) > 2 else ''))
open('ground.txt', 'w').write('CITY key or place | outline in map units, read off the painting by Sonnet | what is painted there\n' + '\n'.join(o) + '\n'); print(len(o), 'outlines')
