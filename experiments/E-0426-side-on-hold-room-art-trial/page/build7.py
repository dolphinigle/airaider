import base64, io, json, os, sys
from PIL import Image
sys.path.insert(0, '/home/irvan/airaider-fix/experiments/E-0426-side-on-hold-room-art-trial')
E = '/home/irvan/airaider-fix/experiments/E-0426-side-on-hold-room-art-trial/cut'; T = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(T, 'hold6-art.json'))); A = D['A']; DIM = D['DIM']
def uri(im, fmt, **kw):
    b = io.BytesIO(); im.save(b, fmt, **kw); return f'data:image/{fmt.lower()};base64,' + base64.b64encode(b.getvalue()).decode()
def rs(im, w): return im.resize((w, int(im.height * w / im.width)), Image.LANCZOS)
sky = (170, 205, 230)
for t in range(1, 7):
    im = Image.open(os.path.join(E, f'six16b-kitchen-t{t}.png')).convert('RGBA'); flat = Image.new('RGBA', im.size, sky + (255,)); flat.alpha_composite(im)
    A[f'k16bs-t{t}'] = uri(rs(flat.convert('RGB'), 420), 'JPEG', quality=84)
    if t == 2: A['k16b-t2'] = uri(rs(im, 1000), 'WEBP', quality=86)
    if t == 4: A['k16b-t4'] = uri(rs(im, 1500), 'WEBP', quality=86)
    sm = Image.open(os.path.join(E, f'six16c-smithy-t{t}.jpg')).convert('RGB'); A[f'sm16s-t{t}'] = uri(rs(sm, 420), 'JPEG', quality=84)
    if t == 3: A['sm16-t3'] = uri(rs(sm, 1000), 'WEBP', quality=86)
    A[f'cqk-t{t}'] = uri(rs(Image.open(os.path.join(E, f'chibi6-kitchen-t{t}.jpg')).convert('RGB'), 300), 'JPEG', quality=86)
    A[f'cqs-t{t}'] = uri(rs(Image.open(os.path.join(E, f'chibi6-smithy-t{t}.jpg')).convert('RGB'), 300), 'JPEG', quality=86)
for k in ['k16-t2', 'k16-t4', 'views-smithy-t3']: A.pop(k, None)
json.dump({'A': A, 'DIM': DIM}, open(os.path.join(T, 'hold7-art.json'), 'w'))
SRC = json.load(open(os.path.join(T, 'hold6-src.json')))
from check4 import haiku, jpg
Q = 'One room of a 2D side-view game. Give every particle spot: open fire or embers ("fire"), smoke or steam ("smoke"), lamp, candle or lantern glow ("glow"), glittering ore or gold ("sparkle"). Positions as fractions (x from left, y from top, 0-1), w and h the size. JSON: {"sources": [{"type": "fire", "x": 0.5, "y": 0.6, "w": 0.1, "h": 0.08}]}'
for key, f in (('k16b-t2', 'six16b-kitchen-t2.png'), ('sm16-t3', 'six16c-smithy-t3.jpg')):
    if key not in SRC: a, c = haiku(jpg(rs(Image.open(os.path.join(E, f)).convert('RGB'), 1200)), Q); SRC[key] = a; print(key, a)
json.dump(SRC, open(os.path.join(T, 'hold7-src.json'), 'w'))
print(len(A), round(sum(len(v) for v in A.values()) / 1e6, 2), 'MB')
