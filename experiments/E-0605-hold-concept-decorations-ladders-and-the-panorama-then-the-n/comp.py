# E-0605 composite (pts 1859, 1860): lay each fort (transparent background) over its tier's landscape.
# The landscape's horizon (painted at its vertical middle) is placed just below the top of the Gate's opening, found from the fort's alpha:
# the first long transparent run below the fort's middle height, in the centre columns. Usage: python3 comp.py M1 M2 ...
import sys
from PIL import Image

def gate_top(a, W, H):
    tops = []
    for x in range(W // 2 - 60, W // 2 + 61, 20):
        y, run = H // 3, None
        while y < H:
            if a.getpixel((x, y)) < 20:
                start = y
                while y < H and a.getpixel((x, y)) < 20: y += 1
                if y - start > 40: run = (start, y); break
            y += 1
        if run: tops.append(run)
    tops.sort()
    return tops[len(tops) // 2] if tops else (H // 2, H // 2 + 100)

for cid in sys.argv[1:]:
    t = cid[-1]
    fort = Image.open(f'raw/pics/comp/{cid}-fort.png').convert('RGBA'); W, H = fort.size
    a = fort.getchannel('A'); hist = a.histogram(); n = sum(hist)
    top, bot = gate_top(a, W, H); horizon = top + int(0.35 * (bot - top)) + {'4': -45}.get(t, 0)  # L4's painted horizon sits below its middle
    land = Image.open(f'raw/pics/comp/L{t}.png').convert('RGBA')
    s = max(W / land.width, 2 * (H - horizon) / land.height, 2 * horizon / land.height) * 1.02
    L = land.resize((int(land.width * s), int(land.height * s)), Image.LANCZOS)
    canvas = Image.new('RGBA', (W, H)); canvas.paste(L, ((W - L.width) // 2, horizon - L.height // 2))
    Image.alpha_composite(canvas, fort).convert('RGB').save(f'raw/pics/comp/{cid}-comp.png')
    print(cid, (W, H), 'see-through', round(sum(hist[:16]) / n, 3), 'gate', (top, bot), 'horizon', horizon)
