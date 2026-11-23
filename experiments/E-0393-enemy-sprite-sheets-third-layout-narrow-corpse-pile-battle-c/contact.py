# E-0393: the designer's overview images (from the experiment folder; E-0391 contact.py).
#   python3 contact.py contact <run> <out.jpg>     the five sheets of a run in a labelled grid (3 across)
#   python3 contact.py compare <run> <out-prefix>  per type: E-0391's sheet (raw/set2) | this run's sheet; <prefix>-<id>.jpg and <prefix>-all.jpg
#   python3 contact.py lineup <frames dir> <out.jpg>  per type the cut idle, kneel and corpse frames side by side at the game's one
#                                                  scale, each enlarged by its foe-art.json scale (height_cm / 200 over 2 m)
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__))
EXP = os.path.dirname(here)
E91 = os.path.join(EXP, next(d for d in os.listdir(EXP) if d.startswith('E-0391-')))
specs = {k: v for k, v in json.load(open(os.path.join(here, 'specs.json'))).items() if not k.startswith('_')}
try: FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except OSError: FONT = ImageFont.load_default()
def label(im, text):
    d = ImageDraw.Draw(im); w = d.textlength(text, font=FONT)
    d.rectangle((0, 0, w + 16, 32), fill=(20, 18, 15)); d.text((8, 4), text, fill=(255, 255, 255), font=FONT)
    return im
def name(k, sp): return f"{sp['type']}: {sp['name']}, {sp['height_cm']} cm" + (f" (drawn to 2 m, x{sp['height_cm'] / 200:g})" if sp['height_cm'] > 200 else '')
mode = sys.argv[1]
if mode == 'contact':
    run, out = sys.argv[2], sys.argv[3]
    tiles = []
    for k, sp in specs.items():
        p = os.path.join(here, 'raw', run, f'{k}-sheet.png')
        t = Image.open(p).convert('RGB').resize((800, 640), Image.LANCZOS) if os.path.exists(p) else Image.new('RGB', (800, 640), (60, 60, 60))
        tiles.append(label(t, name(k, sp)))
    cols = 3; rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * 804, rows * 644), (255, 255, 255))
    for i, t in enumerate(tiles): sheet.paste(t, ((i % cols) * 804, (i // cols) * 644))
    sheet.save(out, quality=88); print('ok', out, sheet.size)
elif mode == 'compare':
    run, pre = sys.argv[2], sys.argv[3]
    rows = []
    for k, sp in specs.items():
        a, b = os.path.join(E91, 'raw', 'set2', f'{k}-sheet.png'), os.path.join(here, 'raw', run, f'{k}-sheet.png')
        a = label(Image.open(a).convert('RGB').resize((800, 640), Image.LANCZOS), f"{sp['type']}: second layout (E-0391)") if os.path.exists(a) else Image.new('RGB', (800, 640), (60, 60, 60))
        b = label(Image.open(b).convert('RGB').resize((800, 640), Image.LANCZOS), 'third layout (E-0393)') if os.path.exists(b) else Image.new('RGB', (800, 640), (60, 60, 60))
        row = Image.new('RGB', (1604, 640), (255, 255, 255)); row.paste(a, (0, 0)); row.paste(b, (804, 0))
        row.save(f'{pre}-{k}.jpg', quality=86); rows.append(row); print('ok', f'{pre}-{k}.jpg')
    allim = Image.new('RGB', (1604, len(rows) * 644), (255, 255, 255))
    for i, r in enumerate(rows): allim.paste(r, (0, i * 644))
    allim.save(f'{pre}-all.jpg', quality=84); print('ok', f'{pre}-all.jpg', allim.size)
else:
    fdir, out = sys.argv[2], sys.argv[3]
    # each canvas is 640 x 768 at 501 px for 220 cm, feet 11 px over its bottom; shown at half size, each enlarged by its foe-art.json
    # scale (the game's, for a figure drawn to the 2 m line), all on one ground line, with a red 2 m mark and a grey 1 m mark
    meta = json.load(open(os.path.join(fdir, 'foe-art.json')))
    TW, TH, BASE = 330, 600, 560; half_ground = (768 - 11) / 2
    small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16) if FONT != ImageFont.load_default() else FONT
    FR = ('idle', 'kneel', 'corpse')
    ks = [k for k in specs if os.path.exists(os.path.join(fdir, f'{k}-idle.webp'))]
    # one panel a type (idle | kneel | corpse), two panels across
    PW = len(FR) * TW; cols = 2; nrow = (len(ks) + cols - 1) // cols
    sheet = Image.new('RGBA', (cols * PW + (cols - 1) * 8, nrow * TH + (nrow - 1) * 8), (255, 255, 255, 255)); d = ImageDraw.Draw(sheet)
    for i, k in enumerate(ks):
        sc = meta.get(k, {}).get('scale', 1); px, py = (i % cols) * (PW + 8), (i // cols) * (TH + 8)
        d.rectangle((px, py, px + PW - 1, py + TH - 1), fill=(236, 232, 226))
        for cm, col in ((200, (200, 60, 60)), (100, (120, 120, 120))):
            y = py + BASE - round(cm * 501 / 220 / 2)
            for xx in range(px, px + PW, 14): d.line((xx, y, xx + 7, y), fill=col, width=1)
        for j, fr in enumerate(FR):
            x = px + j * TW
            im = Image.open(os.path.join(fdir, f'{k}-{fr}.webp')).convert('RGBA')
            im = im.resize((round(im.width / 2 * sc), round(im.height / 2 * sc)), Image.LANCZOS)
            sheet.alpha_composite(im, (round(x + TW / 2 - 160 * sc), round(py + BASE - half_ground * sc)))
            d.text((x + 8, py + 8), f"{specs[k]['type']} {fr}" + (f" (x{sc:g})" if sc != 1 and j == 0 else ''), fill=(20, 18, 15), font=small)
    sheet.convert('RGB').save(out, quality=88); print('ok', out, sheet.size)
