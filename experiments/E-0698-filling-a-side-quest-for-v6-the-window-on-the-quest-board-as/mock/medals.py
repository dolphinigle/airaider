"""The five building medals of the window with the game's own icons: python3 mock/medals.py <in> <out>"""
import os, sys, numpy as np; from PIL import Image, ImageDraw
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); im = Image.open(f'raw/pics/{sys.argv[1]}.png').convert('RGB'); g = np.asarray(im.convert('L')).astype(float); k = 1672 / 2048
# where the plan has them: sheet 1290+5+17, 656+5+56+4; card 166 + 12 across, 152 + 10 down
C = [((1312 + i % 4 * 178 + 166 - 6 - 4 - 23) * k, (721 + i // 4 * 162 + 6 + 54 + 23) * k) for i in range(5)]; S = 6
for (x, y), b in zip(C, ('lab', 'smithy', 'lodge', 'farm', 'mine')):
    T = np.linspace(0, 6.283, 72, endpoint=False); R = lambda X, Y, r: g[np.rint(Y + r * np.sin(T)).astype(int), np.rint(X + r * np.cos(T)).astype(int)]
    # the dark rim: a cream ring just inside a dark one, all the way round
    cs = sorted(((np.percentile(R(X, Y, r - 3.5) - R(X, Y, r), 25), X, Y, r) for X in np.arange(x - 14, x + 14, .5) for Y in np.arange(y - 14, y + 14, .5) for r in np.arange(14, 25, .5)), reverse=True)[:1]; print(b, (round(x), round(y)), cs); cs = [c[1:] for c in cs]
    if not cs or len(sys.argv) < 3: continue
    cx, cy, r = cs[0]; r += 1.5; n = int(r * 2 + 4); m = Image.new('RGBA', (n * S, n * S)); d = ImageDraw.Draw(m); o = (n / 2 - r) * S; d.ellipse((o, o, n * S - o, n * S - o), fill='#4a3018'); o += 1.8 * S; d.ellipse((o, o, n * S - o, n * S - o), fill='#f6ead0')
    i = Image.open(f'mock/i/b-{b}.webp').convert('RGBA'); i = i.crop(i.getbbox()); w = int((r * 2 - 7) * S); i.thumbnail((w, w), Image.LANCZOS) if max(i.size) > w else None; i = i.resize([round(v * w / max(i.size)) for v in i.size], Image.LANCZOS); m.alpha_composite(i, ((n * S - i.width) // 2, (n * S - i.height) // 2)); m = m.resize((n, n), Image.LANCZOS); im.paste(m, (round(cx - n / 2), round(cy - n / 2)), m)
if len(sys.argv) > 2: im.save(f'raw/pics/{sys.argv[2]}.png')
