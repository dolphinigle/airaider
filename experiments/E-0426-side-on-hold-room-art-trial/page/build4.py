import base64, io, json, os
from PIL import Image
E = '/home/irvan/airaider-fix/experiments/E-0426-side-on-hold-room-art-trial/cut'; T = os.path.dirname(os.path.abspath(__file__))
A = json.load(open(os.path.join(T, 'hold-art.json'))); A = {k: v for k, v in A.items() if not k.startswith('prop-')}
DIM = {}
def uri(im, fmt, **kw):
    b = io.BytesIO(); im.save(b, fmt, **kw); return f'data:image/{fmt.lower()};base64,' + base64.b64encode(b.getvalue()).decode()
for k in range(1, 13):
    im = Image.open(os.path.join(E, f'decor-{k}.png')); im = im.resize((int(im.width * 200 / im.height), 200), Image.LANCZOS); A[f'decor-{k}'] = uri(im, 'PNG', optimize=True); DIM[f'decor-{k}'] = im.size
for k in (1, 2):
    im = Image.open(os.path.join(E, f'stairs-{k}.png')); im = im.resize((int(im.width * 380 / im.height), 380), Image.LANCZOS); A[f'stairs-{k}'] = uri(im, 'PNG', optimize=True); DIM[f'stairs-{k}'] = im.size
for t in range(1, 5):
    for pre, key in (('views-kitchen', 'vk'), ('one-kitchen', 'ok')):
        im = Image.open(os.path.join(E, f'{pre}-t{t}.jpg')).convert('RGB'); im = im.resize((560, int(im.height * 560 / im.width)), Image.LANCZOS); A[f'{key}{t}'] = uri(im, 'JPEG', quality=84)
for t in range(1, 7):
    for pre, key in (('six-kitchen', 'sk'), ('six-smithy', 'ss')):
        im = Image.open(os.path.join(E, f'{pre}-t{t}.jpg')).convert('RGB'); im = im.resize((420, int(im.height * 420 / im.width)), Image.LANCZOS); A[f'{key}{t}'] = uri(im, 'JPEG', quality=84)
json.dump({'A': A, 'DIM': DIM}, open(os.path.join(T, 'hold4-art.json'), 'w'))
print(len(A), round(sum(len(v) for v in A.values()) / 1e6, 2), 'MB', DIM)
