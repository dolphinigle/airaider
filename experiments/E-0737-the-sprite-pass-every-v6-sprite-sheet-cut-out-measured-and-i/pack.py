"""E-0737, the last step: every unit's sheet as WebP with its data file beside it, in /mnt/work/airaider/airaider-sprites-v6/<cast|enemy|envoy>/<sheet>.webp + .json. One process; goes on where it stopped.
pack.py cast|enemy|envoy|all [sheet ..]    pack.py check
cast: the raw/cut2 sheet as it is (`box` fits it). enemy, envoy: their pictures laid out here, 8 clear pixels round each (their data counts them), 4 between; `box` added.
Data: E-0744 raw/game (docs/design/particles.md section 8). An envoy's two walking pictures have no data: box, size and low only."""
import itertools, json, os, sys, time, numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); X = lambda n: next(f'{H}/../{d}/raw' for d in sorted(os.listdir(H + '/..')) if d.startswith(n))
OUT = '/mnt/work/airaider/airaider-sprites-v6'; CUT, FX, ENV = H + '/raw/cut2', X('E-0744'), X('E-0725'); PAD, GAP = 8, 4
def layout(S):
    """the pictures in their order, in rows; the split with the smallest sheet"""
    best = None; n = len(S)
    for rows in range(1, min(n, 4) + 1):
        for c in itertools.combinations(range(1, n), rows - 1):
            R = [S[a:b] for a, b in zip((0, *c), (*c, n))]; w = max(sum(s[0] for s in r) + GAP * (len(r) - 1) for r in R); h = sum(max(s[1] for s in r) for r in R) + GAP * (rows - 1)
            if best is None or (max(w, h) > 2048, w * h) < best[0]: best = ((max(w, h) > 2048, w * h), w, h, R)
    _, w, h, R = best; B, y = [], 0
    for r in R:
        x = 0
        for s in r: B.append([x, y, x + s[0], y + s[1]]); x += s[0] + GAP
        y += max(s[1] for s in r) + GAP
    return (w, h), B
def build(kind, u, g):
    if kind == 'cast':
        im = Image.open(f'{CUT}/{u}.png').convert('RGBA'); bad = [k for k, p in g['poses'].items() if p['box'][2] > im.width or p['box'][3] > im.height or [p['box'][2] - p['box'][0], p['box'][3] - p['box'][1]] != p['size']]
        if bad: raise ValueError(f'box outside or of another size: {bad}')
        return im
    P = g['poses']; f = (lambda k: f'{FX}/units/cut/{u}-{k}.png') if kind == 'enemy' else (lambda k: f"{ENV}/sprites/{u}-{dict([('work', 'work-a'), ('walk', 'walk-a')]).get(k, k)}.png")
    if kind == 'envoy':
        for k in ('walk', 'walk-b'):
            if k not in P and os.path.exists(f(k)): w, h = Image.open(f(k)).size; P[k] = dict(size=[w + 2 * PAD, h + 2 * PAD], low=round((h + PAD - 1) / (h + 2 * PAD), 4))
    I = {k: Image.open(f(k)).convert('RGBA') for k in P}; bad = [k for k in P if [I[k].width + 2 * PAD, I[k].height + 2 * PAD] != P[k]['size']]
    if bad: raise ValueError(f'picture and data differ in size: {bad}')
    size, B = layout([P[k]['size'] for k in P]); im = Image.new('RGBA', size)
    for k, b in zip(list(P), B): im.paste(I[k], (b[0] + PAD, b[1] + PAD)); P[k] = {'box': b, **P[k]}
    return im
def pack(kind, u):
    o = f'{OUT}/{kind}/{u}'; g = json.load(open(f'{FX}/game/{kind}/{u}.json')); im = build(kind, u, g); g['px'] = list(im.size)
    im.save(o + '.part', 'WEBP', quality=95, method=4, exact=True); b = Image.open(o + '.part'); b.load()
    if b.size != im.size or not np.array_equal(np.asarray(b.convert('RGBA'))[..., 3], np.asarray(im)[..., 3]): raise ValueError('the WebP is not the sheet')
    os.replace(o + '.part', o + '.webp'); open(o + '.jpart', 'w').write(json.dumps(g, separators=(',', ':'), ensure_ascii=False)); os.replace(o + '.jpart', o + '.json')
if __name__ == '__main__':
    os.nice(19 - os.nice(0)); K = ['cast', 'enemy', 'envoy']
    if sys.argv[1] == 'check':
        for k in K:
            W = {f[:-5] for f in os.listdir(f'{FX}/game/{k}')}; F = os.listdir(f'{OUT}/{k}'); a, b = ({f[:-len(e)] for f in F if f.endswith(e)} for e in ('.webp', '.json')); print(k, 'wanted', len(W), 'webp', len(a), 'json', len(b), 'missing', sorted(W - (a & b))[:5], 'strangers', sorted((a | b) - W)[:5], 'left over', [f for f in F if 'part' in f][:3], round(sum(os.path.getsize(f'{OUT}/{k}/{f}') for f in F) / 1e9, 2), 'GB')
        sys.exit()
    for k in K if sys.argv[1] == 'all' else [sys.argv[1]]:
        os.makedirs(f'{OUT}/{k}', exist_ok=True); L = sys.argv[2:] or sorted(f[:-5] for f in os.listdir(f'{FX}/game/{k}')); t = time.time(); n = 0; L = [u for u in L if sys.argv[2:] or not os.path.exists(f'{OUT}/{k}/{u}.json')]; print(time.strftime('%H:%M'), k, len(L), 'to go', flush=True)
        for u in L:
            try: pack(k, u); n += 1
            except Exception as e: print('FAILED', k, u, repr(e)[:200], flush=True)
            if n % 200 == 0: print(time.strftime('%H:%M'), k, n, flush=True)
        print(time.strftime('%H:%M'), k, 'END', n, 'packed in', round(time.time() - t), 's', flush=True)
