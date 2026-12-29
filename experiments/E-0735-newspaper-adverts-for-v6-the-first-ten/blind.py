"""python3 blind.py OUT: contact sheets with NUMBERS only (blind.json: number -> id), for a look that cannot be led by what was asked. Adverts and news nine to a sheet, large four. Rows of blind.json are compared with the table afterwards."""
import json, os, random, sys, make, large
from PIL import Image, ImageDraw, ImageFont
O = sys.argv[1]; os.makedirs(O, exist_ok=True); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
OLD = {k for n in ('sheet1', 'sheet2', 'sheet3', 'sheet4', 'news1') for k in make.SHEETS[n]}; only = set(sys.argv[2:]); N = {}; n = 0
for kind, ks, d, w, h, cols, per in [(t, [k for k in make.K if make.kind(k) == t and k not in OLD], 'ink', 500, 330 if t == 'advert' else 250, 3, 9) for t in ('advert', 'news')] + [('large', [k for k in large.T if k.startswith('l-')], 'large', 760, 507, 2, 4)]:
    ks = [k for k in ks if os.path.exists(f'raw/{d}/{k}.webp') and (not only or k in only)]; random.Random(1).shuffle(ks)
    for i in range(0, len(ks), per):
        im = Image.new('RGB', (cols * (w + 16), -(-per // cols) * (h + 44)), (250, 229, 195)); D = ImageDraw.Draw(im)
        for j, k in enumerate(ks[i:i + per]):
            n += 1; N[n] = k; x, y = j % cols * (w + 16) + 8, j // cols * (h + 44) + 6; p = Image.open(f'raw/{d}/{k}.webp').convert('RGBA'); f = min(w / p.width, h / p.height); p = p.resize((round(p.width * f), round(p.height * f)), Image.LANCZOS); im.paste(p, (x + (w - p.width) // 2, y), p); D.text((x, y + h + 2), str(n), (170, 0, 0), F)
        im.save(f'{O}/{kind}-{i // per + 1:02}.png')
json.dump(N, open(O + '/blind.json', 'w')); print(n, len(os.listdir(O)) - 1, 'sheets')
