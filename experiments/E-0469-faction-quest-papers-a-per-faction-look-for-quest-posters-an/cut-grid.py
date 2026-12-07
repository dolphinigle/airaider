# E-0469: crests-1's Isles and Woods shields touch (one alpha piece across the row line at y 645), so cut-alpha.py gave both to the
# Isles cell. This re-cuts the named cells by plain grid rectangles (cut-alpha.py's found lines), trimmed and centred the same way.
#   python3 cut-grid.py <sheet.png> <out dir> <xs> <ys> <cell=name,...>     e.g. ... 0,352,669,1024 0,331,645,1024 3=isles,6=woods
import sys
from PIL import Image
src, out, xs, ys = sys.argv[1], sys.argv[2], [int(v) for v in sys.argv[3].split(',')], [int(v) for v in sys.argv[4].split(',')]
im = Image.open(src).convert('RGBA'); n = len(xs) - 1
for pair in sys.argv[5].split(','):
    i, name = pair.split('='); i = int(i); r, c = divmod(i, n)
    ic = im.crop((xs[c], ys[r], xs[c + 1], ys[r + 1]))
    ic = ic.crop(ic.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    s = int(max(ic.size) * 1.08); canvas = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    canvas.paste(ic, ((s - ic.size[0]) // 2, (s - ic.size[1]) // 2)); canvas.resize((256, 256), Image.LANCZOS).save(f'{out}/{name}.png')
    print(name, ic.size)
