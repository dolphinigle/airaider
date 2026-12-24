# One big picture a kind for the page: covers (standing, sitting / cage, tied) and opening (cloaks, things / cages, bonds).  python3 sheets.py <page folder>/img [covers|opening]
import sys, os, json
from PIL import Image
from concurrent.futures import ProcessPoolExecutor as PP
H = os.path.dirname(os.path.abspath(__file__)); W, HH = 1300, 732
SETS = {'covers': ('standing', 'sitting', 'caged', 'tied'), 'opening': ('fly', 'things', 'burst', 'snap')}
def one(a):
    out, k, n = a; f = [f'{H}/raw/page/img/{k}-{v}.webp' for v in SETS[n]]; f = [x if os.path.exists(x) else None for x in f]
    if sum(x is not None for x in f) < 3: return k + ' not yet'
    B = Image.new('RGB', (W * 2 + 12, HH * 2 + 12), (20, 22, 32))
    for i, x in enumerate(f):
        if x: B.paste(Image.open(x).convert('RGB').resize((W, HH), Image.LANCZOS), (i % 2 * (W + 12), i // 2 * (HH + 12)))
    B.save(f'{out}/{n}-{k}.webp', quality=84, method=4); return ''
if __name__ == '__main__':
    ks = [t['kind'].lower().replace(' ', '-') for t in json.load(open(H + '/table.json'))]
    with PP(3) as ex: print([r for r in ex.map(one, [(sys.argv[1], k, n) for n in sys.argv[2:] or SETS for k in ks]) if r])
