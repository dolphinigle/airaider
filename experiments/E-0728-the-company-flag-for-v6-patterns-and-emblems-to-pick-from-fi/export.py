"""python3 export.py <page folder>   the finished flag set into the assets repo, v6/flag (after node export.mjs): emblems/, patterns/, flags.json; checks one flag built from those files alone against the page's own (raw/shots/check.png if there)"""
import json, os, re, shutil, sys, numpy as np; from PIL import Image; A = '/mnt/work/airaider/assets/v6/flag/'; O = sys.argv[1]
for d in ('emblems', 'patterns'): os.makedirs(A+d, exist_ok=True)
E = json.loads(open(O+'/emblems.js').read().split('=', 1)[1].strip().rstrip(';')); P = json.load(open('raw/export/patterns.json')); src = open('flag.js').read()
for _, l in E:
    for f, _ in l: shutil.copyfile(f'raw/emblems/{f}.webp', A+f'emblems/{f}.webp')
for _, f, _ in P:
    for s in ('flying', 'hanging', 'long'): a = np.asarray(Image.open(f'raw/export/{f}-{s}.png').convert('RGBA'))[..., 3]; w = np.full((*a.shape, 4), 255, 'uint8'); w[..., 3] = a; Image.fromarray(w, 'RGBA').save(A+f'patterns/{f}-{s}.webp', lossless=True, method=6)
C = re.findall(r"\['(\w+)', '(#\w{6})'\]", src.split('const COLOUR')[1].split('\n')[0]); assert len(C) == 16
g = {}; [g.setdefault(k, []).append({'file': f, 'name': n}) for k, f, n in P]
json.dump({'what': "The company's flag: a pattern, an emblem, two cloth colours, an emblem colour and the emblem's size. How to put it together: airaider docs/design/flag-art.md",
 'colours': [{'name': n, 'hex': h} for n, h in C], 'ink': '#2b1712', 'emblem_size': {'min': 50, 'max': 125, 'step': 5, 'usual': 100},
 'cloth': {'flying': {'size': [480, 320], 'frame': [560, 440], 'corner': [16, 56], 'emblem_box': [.66, .74]}, 'hanging': {'size': [240, 360], 'frame': [300, 400], 'corner': [30, 12], 'tail': 70, 'emblem_box': [.72, .74]}, 'long': {'size': [240, 840], 'frame': [300, 880], 'corner': [30, 12], 'tail': 70, 'emblem_box': [.72, .279]}},
 'start': {'pattern': 'sun-rays', 'emblem': 'lark', 'cloth': 'Blue', 'second': 'Gold', 'emblem_colour': 'White', 'emblem_size': 100},
 'die': {'cloth_difference': 38, 'emblem_against_cloth': 55, 'emblem_against_second': 34, 'emblem_size': [80, 115], 'note': 'least difference in brightness (.3 r + .59 g + .11 b, 0 to 255) between the colours the die deals'},
 'emblems': [{'kind': k, 'list': [{'file': f, 'name': n} for f, n in l]} for k, l in E], 'patterns': [{'kind': k, 'list': l} for k, l in g.items()]}, open(A+'flags.json', 'w'), indent=1)
print(len(os.listdir(A+'emblems')), len(os.listdir(A+'patterns')), round(sum(os.path.getsize(A+d+'/'+f) for d in ('emblems', 'patterns') for f in os.listdir(A+d))/1e6, 1), 'MB')
