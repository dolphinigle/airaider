"""A country's four strips out of its accepted picture (round 11, low resolution on Codex).  All share one canvas of the page's units, X0..X1 by Y0..Y1 (3:1), so that at rest they add up to the picture.
  python3 strips.py plan taiga   -> raw/earth/st-taiga-<layer>.png, prompts/st-taiga-<layer>.txt; then ./draw.sh st-taiga-<layer> 2172x724 raw/earth/st-taiga-<layer>.png
  python3 strips.py join taiga <out>  -> the layers cut out (<out>/tg-<layer>.webp), raw/pics/st-taiga-rest.png: all of them together at rest"""
import sys, os, json, numpy as np, gate as K; from PIL import Image; from scipy import ndimage as N; H = K.H; GREY = (128, 128, 128); LINE = 712
X0, X1, Y0 = -330, 2002, -36; YG = 660; CW = X1-X0; CH = CW/3; Z = 2172/CW; PIC = {'taiga': 'blend-taiga-bf-land'}
C = {'taiga': dict(
  far=('the far mountains: blue, with snow in their folds, and pale blue wooded hills at their feet', 'More of the same mountain range at the left and the right, of the same height. Below, the pale blue wooded hills go on down to the bottom edge of the picture, plain and quiet.', 'The sky and the clouds become flat pure magenta, #FF00FF, with a crisp edge along the ridges.'),
  mid=('the far shore of a lake: a dark green spruce forest with bays and low green points of land', 'The same spruce forest and shore go on to the left and the right edge, with crowns of uneven height. Where the grey lies over the shore, the shore goes on behind it. The near side of the lake is a low grassy bank, right along the lower grey; it runs down to the bottom edge of the picture as plain, quiet grass.', 'The whole lake, its water with every reflection, becomes flat pure magenta, #FF00FF, with a crisp shoreline: the game makes the water itself. What is magenta already stays so. The mountains, the pale hills and the sky above the dark forest become magenta too.'),
  ground=('the ground, cut open and seen from the side: a thin edge of grass and moss with hanging tufts and roots, and grey stony earth with big boulders under it', 'The same cut ground goes on to the left and the right edge, its grass edge at the same height, uneven, with tufts that hang over the cut, some short and some long. Below, the earth goes on down to the bottom edge in large calm shapes, a little darker with depth.', 'What is magenta stays flat pure magenta, #FF00FF; only single blades of grass stand up into it.'))}
NEAR = open(H + '/prompts/st-taiga-near.txt').read() if os.path.exists(H + '/prompts/st-taiga-near.txt') else ''   # the near land's prompt was the first round's, and held its place
def TEXT(n, k):
    what, fill, mag = C[n][k]
    return f"""The attached picture is a half finished strip for a side-on game: {what}. Finish it.

- What is painted there is final: every shape keeps its exact place, size and colour. Nothing is moved, stretched or painted larger.
- Paint only the flat grey areas, as more of the very same land in the same hand, with no visible seam. {fill}
- {mag} No sky, cloud, mist, shadow or glow in the magenta.

A very wide strip, three times as wide as high. Even midday light in summer. {K.R.ST} No fort, no house, nobody, no animals, no boats, no writing. No magenta or pink edge on the land itself, no flat grey is left.
"""
def place(im, y0): c = Image.new('RGB', (2172, 724), GREY); c.paste(im.resize((round(1672*Z), round(941*Z)), Image.LANCZOS), (round(-X0*Z), round(-y0*Z))); return np.asarray(c).copy()
if __name__ == '__main__':
    n = sys.argv[2]; im = Image.open(f'{H}/raw/pics/{PIC[n]}.png').convert('RGB')
    if sys.argv[1] == 'plan':
        nr = K._g['unmix'](Image.open(f'{H}/raw/pics/st-{n}-near.png').convert('RGB').resize((2172, 724)), 12)[..., 3] > 40; nr = N.binary_dilation(N.binary_closing(nr, iterations=4), iterations=5); v = lambda y, y0=Y0: round((y-y0)*Z)   # where the near land covers the rest
        for k in ('far', 'mid', 'ground'):
            a = place(im, YG if k == 'ground' else Y0); side = np.abs(a.astype(int)-128).max(2) < 3
            if k == 'ground': a[:v(LINE-14, YG)] = K.R.MAG
            else: a[nr] = GREY
            if k == 'far': a[v(188):] = GREY
            if k == 'mid': a[:v(150)] = K.R.MAG; a[v(452):] = GREY
            Image.fromarray(a).save(f'{H}/raw/earth/st-{n}-{k}.png'); open(f'{H}/prompts/st-{n}-{k}.txt', 'w').write(TEXT(n, k)); print(k, len(TEXT(n, k).split()), 'words, grey', f'{(np.abs(a.astype(int)-128).max(2) < 3).mean():.0%}')
    if sys.argv[1] == 'join':
        O = sys.argv[3]; os.makedirs(O, exist_ok=True); rest = np.full((941, 1672, 3), (150, 200, 235), float)
        for k in ('far', 'mid', 'near', 'ground'):
            p = Image.open(f'{H}/raw/pics/st-{n}-{k}.png').convert('RGB'); assert abs(p.width/p.height-3) < .02, p.size; p = p.resize((2172, 724), Image.LANCZOS); f = K._g['unmix'](p, 12).astype(float); c = f[..., :3]; ov = np.minimum(c[..., 0], c[..., 2])-c[..., 1]; hole = N.binary_dilation(f[..., 3] < 60, iterations=1); pull = np.clip(ov-(8 if k != 'near' else 30), 0, None)*hole; c[..., 0] -= pull; c[..., 2] -= pull
            Image.fromarray(f.clip(0, 255).astype('uint8')).save(f'{O}/tg-{k}.webp', quality=92, method=4); y0 = YG if k == 'ground' else Y0; s = np.asarray(Image.fromarray(f.clip(0, 255).astype('uint8')).resize((round(CW), round(CH)), Image.LANCZOS), float); y = np.clip(np.arange(941)-y0, 0, s.shape[0]-1); part = s[y][:, -X0:-X0+1672].copy(); part[(np.arange(941) < y0) | (np.arange(941) >= y0+s.shape[0])] = 0; rest = K.over(rest, part)
            al = f[..., 3] > 128; top = np.where(al.any(0), al.argmax(0), 724)/Z+y0; print(k, p.size, f'solid {al.mean():.0%}, holes at the bottom {1-al[-1].mean():.0%}, top line {top.min():.0f} to {top.max():.0f}, half-clear {((f[..., 3] > 20) & (f[..., 3] < 235)).mean():.1%}, {os.path.getsize(f"{O}/tg-{k}.webp")//1024} KB')
        K.sv(rest, f'{H}/raw/pics/st-{n}-rest.png'); a = np.asarray(im, float); d = np.abs(rest-a).mean(2); print('against the picture, by height:', {f'{y}-{y+80}': round(float(d[y:y+80].mean()), 1) for y in range(60, 941, 110)})
    if sys.argv[1] == 'forts':   # forts taiga <out>: both forts at twice the size, no fort shadow on the land, and the scene's numbers
        O = sys.argv[3]; d = {}; import earth as E
        for k, b in (('tall', 'big-tall-t3'), ('small', 'big-small-t1')):
            f = K.key(Image.open(f'{H}/raw/bare/{b}.png'))
            if k == 'tall': m = E.region('tall-t3')[0]; m = N.gaussian_filter(np.asarray(Image.fromarray((m*255).astype('uint8')).resize((f.shape[1], f.shape[0])), float)/255, 2); f[..., 3] *= 1-m
            Image.fromarray(f.clip(0, 255).astype('uint8')).save(f'{O}/tg-fort-{k}.webp', quality=88, method=4); d[k] = json.load(open(f'{H}/raw/bare/{b}.json')); print(k, f.shape, f'{(f[..., 3] > 128).mean():.0%}', os.path.getsize(f'{O}/tg-fort-{k}.webp')//1024, 'KB')
        f = K.key(Image.open(f'{H}/raw/pics/piece-{n}-b.png').convert('RGB').resize((1672, 941), Image.LANCZOS), 12); Image.fromarray(f.clip(0, 255).astype('uint8')).save(f'{O}/tg-gateroad.webp', quality=90, method=4)
        json.dump({'gate': K.G, 'rooms': d}, open(f'{O}/tg.json', 'w'))
