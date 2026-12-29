"""python3 contact.py OUT [ids from the end of the tables: first number]: contact sheets of the cut pictures for the look, with each one's id, line and what was asked: adverts and news 12 to a sheet, large 6"""
import os, sys, make, large
from PIL import Image, ImageDraw, ImageFont
O = sys.argv[1]; only = set(sys.argv[2:]); os.makedirs(O, exist_ok=True); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
def sheet(name, ks, src, text, w, h, cols):
    im = Image.new('RGB', (cols * (w + 16), -(-len(ks) // cols) * (h + 78)), (250, 229, 195)); d = ImageDraw.Draw(im)
    for i, k in enumerate(ks):
        x, y = i % cols * (w + 16) + 8, i // cols * (h + 78) + 6; p = Image.open(src(k)).convert('RGBA'); p.thumbnail((w, h), Image.LANCZOS); im.paste(p, (x + (w - p.width) // 2, y + (h - p.height) // 2), p)
        d.text((x, y + h + 4), k, (160, 0, 0), F); t, line, n = text(k).split(), '', 0
        for word in t + [None]:
            if word is None or d.textlength(line + ' ' + word, F) > w:
                d.text((x, y + h + 24 + n * 17), line, (0, 0, 0), F); n += 1; line = word or ''
                if n > 2: break
            else: line = (line + ' ' + word).strip()
    im.save(f'{O}/{name}.png')
for kind, ks, src, text, w, h, cols, per in [(n, [k for k in make.K if make.kind(k) == n and os.path.exists(f'raw/ink/{k}.webp')], lambda k: f'raw/ink/{k}.webp', lambda k: make.T[k][0] + ' = ' + make.T[k][1], 380, 250 if n == 'advert' else 200, 4, 12) for n in ('advert', 'news')] + [('large', [k for k in large.T if os.path.exists(f'raw/large/{k}.webp')], lambda k: f'raw/large/{k}.webp', lambda k: large.T[k][1], 760, 507, 2, 6)]:
    if only: ks = [k for k in ks if k in only]
    for i in range(0, len(ks), per): sheet(f'{kind}-{i // per + 1:02}', ks[i:i + per], src, text, w, h, cols)
print(sorted(os.listdir(O)))
