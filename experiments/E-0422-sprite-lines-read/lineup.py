"""The 12 idle frames at one scale (all 2.2773 px a cm) on one ground, with the template line (yellow), Claude's label (white) and
Luna's ruler read (cyan, medium effort, read 1; the template line where the read was more than 30 cm off it)."""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); S = json.load(open('sets.json')); L = json.load(open('labels.json')); PPC = 2.2773
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
TOP_CM = 290; HPX = int(TOP_CM * PPC); cells = []
for kind, K in S.items():
    for n, s in K['sets'].items():
        im = Image.open(os.path.join(K['dir'], *n.split('/')[:-1], n.split('/')[-1] + '-idle.webp')).convert('RGBA')
        a = np.array(im)[..., 3] > 40; xs = np.where(a.any(0))[0]; g = K['ground']
        crop = im.crop((int(xs.min()) - 6, g - HPX, int(xs.max()) + 6, g + 4)); y0 = g - HPX
        line = g - min(s['cm'], K.get('cap', 999)) * PPC
        r = json.load(open(f'reads/luna-v2-med/{n.replace("/", "__")}-g0-r1.json'))['answer'].get('skull_top', line)
        if abs(r - line) / PPC > 30: r = line
        bg = Image.new('RGBA', crop.size, (58, 60, 66, 255)); bg.alpha_composite(crop); d = ImageDraw.Draw(bg); w = bg.width
        for y, col, dash in ((line, (255, 214, 0), 10), (L[n], (255, 255, 255), 0), (r, (0, 229, 255), 4)):
            yy = y - y0
            for x in range(0, w, (dash * 2) or w):
                d.line([(x, yy), (min(w, x + (dash or w)), yy)], fill=col, width=3)
        cells.append((n.split('/')[0].replace('-', ' '), bg))
gap = 14; W = sum(c.width for _, c in cells) + gap * (len(cells) - 1); out = Image.new('RGB', (W, HPX + 4 + 30), (40, 42, 47)); d = ImageDraw.Draw(out); x = 0
for n, c in cells:
    out.paste(c, (x, 0)); d.text((x + 4, HPX + 10), n, fill=(230, 230, 230), font=F); x += c.width + gap
out = out.resize((int(out.width * 0.5), int(out.height * 0.5)), Image.LANCZOS)
out.save('out/lineup.jpg', quality=86); print(out.size, os.path.getsize('out/lineup.jpg'))
