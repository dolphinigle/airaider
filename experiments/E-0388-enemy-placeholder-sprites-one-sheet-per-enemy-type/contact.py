# E-0388: the designer's overview images.
#   python3 contact.py contact <run> <out.jpg>          all 22 sheets of a run in a labelled grid (4 across)
#   python3 contact.py compare <splash run> <sheet run> <out-prefix>   per type with a splash: splash | sheet with splash | sheet without,
#                                                       one image a type plus <out-prefix>-all.jpg
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__))
specs = {k: v for k, v in json.load(open(os.path.join(here, 'specs.json'))).items() if not k.startswith('_')}
try: FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except OSError: FONT = ImageFont.load_default()
def label(im, text):
    d = ImageDraw.Draw(im); w = d.textlength(text, font=FONT)
    d.rectangle((0, 0, w + 16, 32), fill=(20, 18, 15)); d.text((8, 4), text, fill=(255, 255, 255), font=FONT)
    return im
def raw(run, f): return os.path.join(here, 'raw', run, f)
mode = sys.argv[1]
if mode == 'contact':
    run, out = sys.argv[2], sys.argv[3]
    tiles = []
    for k, sp in specs.items():
        p = raw(run, f'{k}-sheet.png')
        t = Image.open(p).convert('RGB').resize((640, 512), Image.LANCZOS) if os.path.exists(p) else Image.new('RGB', (640, 512), (60, 60, 60))
        tiles.append(label(t, f"{sp['type']}: {sp['name']}, {sp['height_cm']} cm"))
    cols = 4; rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * 644, rows * 516), (255, 255, 255))
    for i, t in enumerate(tiles): sheet.paste(t, ((i % cols) * 644, (i // cols) * 516))
    sheet.save(out, quality=88); print('ok', out, sheet.size)
else:
    srun, prun, pre = sys.argv[2], sys.argv[3], sys.argv[4]
    rows = []
    for k, sp in specs.items():
        sp_png = raw(srun, f'{k}-splash.png')
        if not os.path.exists(sp_png): continue
        a = label(Image.open(sp_png).convert('RGB').resize((640, 640), Image.LANCZOS), f"{sp['type']}: splash")
        b = raw(srun, f'{k}-sheet.png'); c = raw(prun, f'{k}-sheet.png')
        b = label(Image.open(b).convert('RGB').resize((800, 640), Image.LANCZOS), 'sheet with the splash') if os.path.exists(b) else Image.new('RGB', (800, 640), (60, 60, 60))
        c = label(Image.open(c).convert('RGB').resize((800, 640), Image.LANCZOS), 'sheet without the splash') if os.path.exists(c) else Image.new('RGB', (800, 640), (60, 60, 60))
        row = Image.new('RGB', (640 + 800 + 800 + 8, 640), (255, 255, 255))
        row.paste(a, (0, 0)); row.paste(b, (644, 0)); row.paste(c, (644 + 804, 0))
        row.save(f'{pre}-{k}.jpg', quality=88); rows.append(row); print('ok', f'{pre}-{k}.jpg')
    if rows:
        allim = Image.new('RGB', (rows[0].width, len(rows) * 644), (255, 255, 255))
        for i, r in enumerate(rows): allim.paste(r, (0, i * 644))
        allim.save(f'{pre}-all.jpg', quality=85); print('ok', f'{pre}-all.jpg', allim.size)
