# One big picture a kind for the page: covers (standing, sitting / cage, tied) and opening (cloaks, things / cages, bonds).  python3 sheets.py <page folder>/img [covers|opening]
import sys, os, json
from PIL import Image
from concurrent.futures import ProcessPoolExecutor as PP
H = os.path.dirname(os.path.abspath(__file__)); W, HH = 1300, 732
SETS = {'covers': ('standing', 'sitting', 'caged', 'tied'), 'opening': ('fly', 'things', 'burst', 'snap')}
def one(a):
    out, k, n = a; f = [f'{H}/raw/page/img/{k}-{v}.webp' for v in SETS[n]]; f = [x if os.path.exists(x) else None for x in f]
    if sum(x is not None for x in f) < 3 - (n == 'opening'): return k + ' not yet'
    x3 = 440 if n == 'opening' else 0; B = Image.new('RGB', (W * 2 + 12, HH * 2 + 12 + x3), (40, 46, 66))
    for i, x in enumerate(f):
        if x: B.paste(Image.open(x).convert('RGB').resize((W, HH), Image.LANCZOS), (i % 2 * (W + 12), i // 2 * (HH + 12)))
    if x3: # below: the four cage cloths, and the seat that stays
        for i, p in enumerate([f'{k}-{s}-cloth' for s in (2, 3, 4, 5)] + [f'{k}-seat']):
            p = f'{H}/raw/open/{p}.webp'
            if os.path.exists(p): im = Image.open(p).convert('RGBA'); im.thumbnail((480, 410 if 'cloth' in p else 260)); B.paste(im, (261 + i * 522 - im.width // 2, HH * 2 + 12 + 220 - im.height // 2), im)
    B.save(f'{out}/{n}-{k}.webp', quality=84, method=4); return ''
if __name__ == '__main__':
    ks = [t['kind'].lower().replace(' ', '-') for t in json.load(open(H + '/table.json'))]
    with PP(3) as ex: print([r for r in ex.map(one, [(sys.argv[1], k, n) for n in sys.argv[2:] or SETS for k in ks]) if r])
