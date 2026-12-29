#!/usr/bin/env python3
"""E-0676 round 10: each pilot curio in one of its rooms with a squad of three, before and after -> raw/play/pilot-<n>-<a|b>.jpg. Sprites: raw/sprites (E-0608, from the archive set concept-art-2026-12).
A curio's height is in mercs, from Haiku (the wall: Haiku said 2, but then it fills the whole picture, so 1.25)."""
from pic import PIC
from PIL import Image
from stage import sky, shadow
import sys
M = .45   # a merc's height in the picture
def sprite(u, pose, h):
    i = Image.open(f'raw/sprites/{u}/u-idle.webp').convert('RGBA'); b = i.getbbox(); p = Image.open(f'raw/sprites/{u}/u-{pose}.webp').convert('RGBA'); k = h / (b[3] - b[1])
    return p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS), k   # feet at x 320, y 506 of a cell
def play(n, room, curio, mercs, x, act, pose, at):
    r = Image.open(PIC(f'raw/pics/{room}.png')).convert('RGBA').resize((1600, 900), Image.LANCZOS); W, H = r.size; F = int(H * .92)
    for s in 'ab':
        b = sky(W, H).convert('RGBA'); b.alpha_composite(r)
        q = Image.open(PIC(f'raw/cuts/{curio}-1a.png') if curio[-2:] not in ('-2',) else PIC(f'raw/cuts/{curio}a.png')); k = H * M * x['h'] / q.height
        c = Image.open(PIC(f"raw/cuts/{curio}{s}.png") if curio[-2:] == '-2' else PIC(f'raw/cuts/{curio}-1{s}.png')).convert('RGBA'); c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
        shadow(b, W * x['x'], F, c.width * .95); b.alpha_composite(c, (min(W - c.width, max(0, round(W * x['x'] - c.width / 2))), F - c.height + 6))
        for u, px in [*mercs, (act, at)]:
            z, m = sprite(u, (pose if s == 'a' else 'celebrate') if u == act else 'idle', H * M); shadow(b, W * px, F, 190); b.alpha_composite(z, (0, 0) if W * px < 320 * m else (round(W * px - 320 * m), round(F - 506 * m))) if W * px >= 320 * m else b.alpha_composite(z.crop((round(320 * m - W * px), 0, z.width, z.height)), (0, round(F - 506 * m)))
        b.convert('RGB').save(f'raw/play/pilot-{n}-{s}.jpg', quality=88)
P = {'2d': ('caves-r2-dim', 'caves-c1-2', [('03G', .10), ('orcG', .26)], {'h': .7, 'x': .76}, '04G', 'attack', .50),
     '1': ('caves-r1', 'caves-c1', [('orcG', .10), ('04G', .26)], {'h': .65, 'x': .72}, '07G', 'work-b', .53),
     '2': ('caves-r2', 'caves-c1-2', [('03G', .10), ('orcG', .26)], {'h': .7, 'x': .76}, '04G', 'attack', .50),
     '3': ('caves-r3', 'caves-w1', [('03G', .075), ('04G', .235)], {'h': 1.2, 'x': .775}, 'orcG', 'attack', .40)}
if __name__ == '__main__': [play(n, *P[n]) for n in (sys.argv[1:] or P)]
