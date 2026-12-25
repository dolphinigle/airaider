"""the picture check's faults, to tick for a redraw -> /mnt/work/airaider-splash/pages/check1/p"""
import json, os, glob
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = '/mnt/work/airaider-splash/pages/check1/p'; os.makedirs(O, exist_ok=True); T = glob.glob(H + '/../../E-0564-*/tables')[0]
R = json.load(open(H + '/faults.json')); W = [[216, 212, 230, 310, 288], [216, 212, 244, 292, 292], [240, 240, 300, 482]]
S = ['idle', 'sad', 'leisure', 'rest', 'surprised', 'angry', 'talking', 'celebrating', 'work A', 'work B', 'walk A', 'walk B', 'wind-up', 'attack']
def name(i):
    t, l = i.split('/'); 
    for f in glob.glob(f'{T}/{t}/rows/{l.rsplit("-", 1)[0]}.json'):
        for r in json.load(open(f)):
            if r['id'] == l: return r['name']
    return l
def box(c):
    n = 0
    for y, w in enumerate(W):
        if c <= n + len(w): k = c - n - 1; s = sum(w); return [round(100 * sum(w[:k]) / s, 1), round(100 * y / 3, 1), round(100 * w[k] / s, 1), 33.3]
        n += len(w)
def one(x):
    i = x['id']; t, l = i.split('/'); hide = x['type'] == 'bare private parts'; f = f"{x['kind']}-{t}-{l}.webp"
    if not hide and not os.path.exists(f'{O}/{f}'):
        m = Image.open(f'/mnt/work/airaider-splash-v6/pics/{t}/{l}.png' if x['kind'] == 'splash' else f'/mnt/work/airaider-splash/pages/pose10/out/{t}--{l}.png').convert('RGB'); m.thumbnail((1100, 1100)); m.save(f'{O}/{f}', quality=84, method=3)
    s = '' if hide else Image.open(f'{O}/{f}').size
    import re; c = re.search(r'Cell (\d+)', x['fault']); c = int(c.group(1)) if c else 0; w = re.sub(r'^Cell \d+ \([^)]*\):\s*|^Cell \d+:\s*', '', x['fault']); w = w[0].upper() + w[1:]
    w = re.sub(r'cell (\d+)', lambda m: 'the ' + S[int(m.group(1)) - 1] + ' sprite', w)
    return dict(id=i, k=x['kind'], who=x['who'], level=x['level'], type=x['type'], name=name(i), what=w, cell=S[c - 1] if c and x['kind'] == 'sheet' else '', box=box(c) if c and x['kind'] == 'sheet' else None, f='' if hide else f, s=s)
D = list(ThreadPoolExecutor(3).map(one, R)); o = ['extra arm or hand', 'extra leg or foot', 'limb in the wrong place', 'wrong limb', 'two tails', 'beast man painted human', 'cut off']
D.sort(key=lambda x: (x['level'] != 'redraw', not x['f'], o.index(x['type']) if x['type'] in o else 9, x['k']))
for n, x in enumerate(x for x in D if x['f']): os.replace(f"{O}/{x['f']}", f'{O}/{n}.webp'); x['f'] = f'{n}.webp'   # short names
open(O + '/index.html', 'w').write(open(H + '/template.html').read().replace('/*DATA*/', json.dumps(D, ensure_ascii=False).replace('</', '<\\/')))
print(len(D), sum(bool(x['f']) for x in D), round(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O)) / 1e6, 1), 'MB'); print([(x['id'], x['cell'], x['what']) for x in D if x['cell']][:6])
