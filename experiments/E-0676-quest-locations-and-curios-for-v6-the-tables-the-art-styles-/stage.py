#!/usr/bin/env python3
"""E-0676: put a room, its curio and three of our sprites together as the game would. stage.py cut SHEET.. | stage.py play ROOM CURIO(png) OUT [pose of the acting merc]"""
from pic import PIC
import sys, os
from PIL import Image, ImageDraw
import numpy as np
G = '/mnt/work/airaider/1/experiments/E-0608-sprite-style-g-shaded-mini-f-with-a-sharp-illustration-finis/raw/cuts/'
def cut(s):
    """a 2 x 2 sheet into raw/cuts/SHEET-1a, -1b, -2a, -2b (a closed, b opened), one shared scale a row"""
    im = Image.open(PIC(f'raw/pics/{s}.png')).convert('RGBA'); a = np.asarray(im.split()[3]) > 60; W, H = im.size; os.makedirs('raw/cuts', exist_ok=True)
    rows = a.sum(1); m = min(range(int(H * .38), int(H * .62)), key=lambda y: rows[y]); R = []
    for r, (y0, y1) in enumerate(((0, m), (m, H)), 1):
        c = a[y0:y1].sum(0); x = min(range(int(W * .35), int(W * .65)), key=lambda i: c[i]); R.append((int(rows[m]), int(c[x])))
        for k, (x0, x1) in zip('ab', ((0, x), (x, W))):
            q = im.crop((x0, y0, x1, y1)); q = q.crop(q.split()[3].point(lambda v: 255 * (v > 60)).getbbox()); q.save(f'raw/cuts/{s}-{r}{k}.png')
    print(s, 'pixels on the cut lines (0 = clean):', R)
def sky(w, h):
    t = np.linspace(0, 1, h)[:, None, None]; top, low = np.array([92, 158, 222]), np.array([222, 238, 246]); return Image.fromarray(np.broadcast_to(top + (low - top) * np.clip(t * 1.6, 0, 1), (h, w, 3)).astype('uint8'))
def sprite(u, pose, h):
    i = Image.open(f'{G}{u}/u-idle.webp').convert('RGBA'); hh = i.getbbox()[3] - i.getbbox()[1]; p = Image.open(f'{G}{u}/u-{pose}.webp').convert('RGBA'); k = h / hh
    return p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS), k
def shadow(b, x, y, w):
    s = Image.new('RGBA', b.size, 0); ImageDraw.Draw(s).ellipse((x - w / 2, y - w * .07, x + w / 2, y + w * .07), fill=(20, 16, 30, 90)); b.alpha_composite(s)
def play(room, curio, out, pose='work', ch=.40, act='04G', all_=None, x=.70):
    r = Image.open(PIC(f'raw/pics/{room}.png')).convert('RGBA'); r = r.resize((1600, round(r.height * 1600 / r.width)), Image.LANCZOS); W, H = r.size
    b = sky(W, H).convert('RGBA'); b.alpha_composite(r); F = int(H * .90)
    who = [u for u in ('orcG', '03G', '04G') if u != act] + [act]
    for u, px in zip(who, (.12, .27, .52 if not all_ else .44)):
        s, k = sprite(u, all_ or (pose if u == act else 'idle'), H * .45 * (1.06 if u == 'orcG' else 1)); shadow(b, W * px, F, 190); b.alpha_composite(s, (round(W * px - s.width / 2), round(F - 506 * k)))
    if curio:
        a = Image.open(PIC(f'raw/cuts/{curio}.png')); pair = Image.open(PIC(f"raw/cuts/{curio[:-1]}a.png")); k = H * ch / pair.height; a = a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS)
        shadow(b, W * x + a.width * .1, F, a.width * .95); b.alpha_composite(a, (round(W * x - a.width * .3), F - a.height + 4))
    b.convert('RGB').save(f'raw/play/{out}.jpg', quality=90)
if __name__ == '__main__':
    os.makedirs('raw/play', exist_ok=True)
    if sys.argv[1] == 'cut': [cut(s) for s in sys.argv[2:]]
    else: play(*sys.argv[2:5], **({'pose': sys.argv[5]} if len(sys.argv) > 5 else {}))
