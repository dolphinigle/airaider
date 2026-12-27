"""The ground far below the land's picture (10 floors down and more), one picture a country for all four seasons.
  python3 deep.py ask <page folder>/sky/tg-<front>.webp <id>   -> raw/earth/<id>-ask.png: the last 120 units of the finished ground on top, the rest flat; attach it
  python3 deep.py lay <front.webp> <painted.png> <out.webp>    -> the deep ground, held to the land's colours and blended into it over those 120 units; it is laid under the front layer from y = 852 of the picture
The other seasons keep the same deep rock; only the join above it is painted anew:
  python3 deep.py asks <season front.webp> <summer deep.webp> <id>   -> raw/earth/<id>-ask.png: the season's last 120 units, an empty band down to 250, the summer's deep ground under it
  python3 deep.py lays <season front.webp> <painted.png> <out.webp> <summer deep.webp>
The paid joins: python3 deep.py askp <season's draft deep.webp> <summer's full-size deep.webp> <id>   -> raw/earth/<id>-ask.png, the draft's join over the full-size rock; then lays
Units: a picture is 2332 wide, a floor with its slab 91."""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
OV, TOP, GAP = 120, 852, 250
def strip(f, w): im = Image.open(f).convert('RGBA'); s = im.width/2332; return im.convert('RGB').crop((0, round(TOP*s), im.width, round((TOP+OV)*s))).resize((w, round(OV*w/2332)), Image.LANCZOS)
if sys.argv[1] == 'ask':
    w, h = 1942, 809; t = strip(sys.argv[2], w); B = Image.new('RGB', (w, h), tuple(int(v) for v in np.asarray(t).reshape(-1, 3).mean(0)*.9)); B.paste(t, (0, 0)); B.save(f'raw/earth/{sys.argv[3]}-ask.png'); print(t.size, B.getpixel((5, 700)))
elif sys.argv[1] == 'asks':
    B = Image.open(sys.argv[3]).convert('RGB'); B = B if B.width > 3000 else B.resize((1942, 809), Image.LANCZOS); w = B.width; t = strip(sys.argv[2], w); y = round(GAP*w/2332); B.paste((255, 0, 255), (0, 0, w, y)); B.paste(t, (0, 0)); B.save(f'raw/earth/{sys.argv[4]}-ask.png'); print(t.size, 'empty down to', y)
elif sys.argv[1] == 'askp':
    S = Image.open(sys.argv[3]).convert('RGB'); w, h = S.size; D = np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((w, h), Image.LANCZOS), float); k = np.clip((np.arange(h)*2332/w-GAP)/60, 0, 1)[:, None, None]; Image.fromarray((D*(1-k)+np.asarray(S, float)*k).astype('uint8')).save(f'raw/earth/{sys.argv[4]}-ask.png')
else:
    p = Image.open(sys.argv[3]).convert('RGB'); w = p.width; t = np.asarray(strip(sys.argv[2], w), float); a = np.asarray(p, float); n = len(t); best = None; g = lambda z: N.gaussian_filter(z.mean(2), 1.5)
    T, A = g(t), g(a[:n+12]);
    for dy in range(-8, 9):
        for dx in range(-8, 9): c = np.corrcoef(T[10:-10, 10:-10].ravel(), A[10+dy:n-10+dy, 10+dx:w-10+dx].ravel())[0, 1]; best = max(best or (-1,), (c, dx, dy))
    c, dx, dy = best; a = N.shift(a, (-dy, -dx, 0), order=1, mode='nearest'); m1, m2 = a[:n].mean((0, 1)), t.mean((0, 1)); print('likeness of the kept strip', round(c, 2), 'moved', dx, dy, 'colour', m1.round(), 'wanted', m2.round())
    lo = lambda z: N.gaussian_filter(z, (0, 40, 0)); d = (t-a[:n]).mean(0, keepdims=True); d = lo(d); y = np.arange(len(a))[:, None, None]; a += d*np.exp(-np.clip(y-n, 0, None)/(n*2.5)); k = np.clip((np.arange(n)[:, None, None]/n-.25)/.65, 0, 1); k = k*k*(3-2*k); a[:n] = t*(1-k)+a[:n]*k
    if sys.argv[1] == 'lays':   # from the empty band's foot down it is the summer's own deep ground
        S = np.asarray(Image.open(sys.argv[5]).convert('RGB').resize(p.size, Image.LANCZOS), float); v = np.arange(len(a))*2332/w; k = np.clip((v-GAP)/60, 0, 1)[:, None, None]; print('below the join it differs from the summer by', np.abs(a-S)[v > GAP+60].mean().round(1)); a = a*(1-k)+S*k
    Image.fromarray(a.clip(0, 255).astype('uint8')).save(sys.argv[4], quality=94, method=4); print(p.size, 'reaches', round((TOP+len(a)*2332/w-769)/91, 1), 'floors below the Gate')
