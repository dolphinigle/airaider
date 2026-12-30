#!/usr/bin/env python3
"""Round 4's last touches: the 1-star paper's inner rule to the exact middle."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
os.chdir(os.path.dirname(os.path.abspath(__file__))); o = lambda p: Image.open(p).convert('RGB')
g = o('raw/pics/g-1.png'); a = np.asarray(g.convert('L'), float); d = np.minimum(np.roll(a, 5, 1), np.roll(a, -5, 1)) - a
r = [x for x in range(700, 900) if (d[290:890, x] > 14).mean() > .6]; m = round(sum(r) / len(r)); L, R, C, T, B = 303, 1297, 800, 214, 941
if abs(m - C) > 1:
    new = Image.new('RGB', (R - L, B - T)); new.paste(g.crop((L, T, m, B)).resize((C - L, B - T), Image.LANCZOS), (0, 0)); new.paste(g.crop((m, T, R, B)).resize((R - C, B - T), Image.LANCZOS), (C - L, 0)); g.paste(new, (L, T)); g.save('raw/pics/g-1.png')
print('rule was at', m)
