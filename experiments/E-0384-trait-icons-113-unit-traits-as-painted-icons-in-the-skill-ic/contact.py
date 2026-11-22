# E-0384: the contact sheet of every shipped trait icon (v5/public/img/traits) for the designer: grouped by kind, each at 64 px on cream
# and 24 px on dark, the trait name under it.   python3 contact.py <icon dir> <out.png>
import sys, os
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]
TITLE = {'race': 'Races', 'gender': 'Genders', 'background': 'Backgrounds', 'body': 'Body traits', 'mark': 'Marks', 'personality': 'Personality', 'mood': 'Moods', 'style': 'Fight styles'}
KINDS = ['race', 'gender', 'background', 'body', 'mark', 'personality', 'mood', 'style']
files = sorted(f[:-4] for f in os.listdir(d) if f.endswith('.png'))
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12); head = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
except OSError: font = head = ImageFont.load_default()
COLS, CW, CH = 10, 120, 118
rows = []
for k in KINDS:
    names = [f for f in files if f.startswith(k + '-')]
    rows.append(('head', k)); rows += [('row', names[i:i + COLS]) for i in range(0, len(names), COLS)]
H = sum(34 if t == 'head' else CH for t, _ in rows) + 10
sheet = Image.new('RGB', (COLS * CW + 20, H), (250, 246, 236)); dr = ImageDraw.Draw(sheet); y = 6
for t, v in rows:
    if t == 'head':
        dr.text((12, y + 8), TITLE[v], fill=(60, 40, 30), font=head); y += 34; continue
    for i, f in enumerate(v):
        x = 10 + i * CW; ic = Image.open(os.path.join(d, f + '.png')).convert('RGBA')
        card = Image.new('RGBA', (CW - 8, 76), (240, 230, 208, 255)); card.alpha_composite(ic.resize((64, 64), Image.LANCZOS), (6, 6))
        dark = Image.new('RGBA', (34, 34), (34, 34, 40, 255)); dark.alpha_composite(ic.resize((24, 24), Image.LANCZOS), (5, 5)); card.alpha_composite(dark, (CW - 8 - 38, 38))
        sheet.paste(card.convert('RGB'), (x, y))
        name = f.split('-', 1)[1].replace('-', ' ')
        dr.text((x + 2, y + 80), name[:18], fill=(30, 30, 30), font=font)
    y += CH
sheet.save(out); print(out, sheet.size)
