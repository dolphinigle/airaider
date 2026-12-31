"""All goals' drawings and the points star on one sheet, in the order and with the names of E-0696 paths.py -> docs/img/concept-art/screens/goals-5-drawings.jpg; stops if a goal has no drawing.  python3 goal-sheet.py"""
import glob, os, re, sys; from PIL import Image, ImageDraw, ImageFont
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, glob.glob('../E-0696-*')[0]); import paths as G
C = '../../docs/img/concept-art/'; slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-'); L = [(p[1], f'{C}goals/{p[0]}-{slug(p[1])}.webp') for p in G.PATHS] + [('The points', C + 'goals/points-star.webp')]
extra = set(os.listdir(C + 'goals')) - {f.split('/')[-1] for _, f in L}; assert not extra, extra
N, w, h = 10, 189, 215; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf', 12); S = Image.new('RGB', (N * w, -(-len(L) // N) * h), 'white'); d = ImageDraw.Draw(S)
for i, (n, f) in enumerate(L):
    im = Image.open(f).convert('RGBA'); im.thumbnail((w - 16, h - 40), Image.LANCZOS); x, y = i % N * w, i // N * h; S.paste(im, (x + (w - im.width) // 2, y + 6 + (h - 40 - im.height) // 2), im); d.text((x + w / 2, y + h - 18), n, 'black', F, 'mm'); assert d.textlength(n, F) < w - 4, n
S.save(C + 'screens/goals-5-drawings.jpg', quality=92); print(len(L), S.size)
