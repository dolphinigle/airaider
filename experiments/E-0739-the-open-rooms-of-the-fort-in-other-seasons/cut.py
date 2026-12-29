# python3 cut.py [ids ...] -> raw/cut/<id>.webp: checks the picture against its usual one (moved? shape?), cuts the outdoors away as the usual rooms were cut (E-0651 open.py), and lays it over a land of its season for the look: raw/look/<id>.webp
import sys, glob, pathlib, importlib.util as U, numpy as np; from PIL import Image
H = pathlib.Path(__file__).resolve().parent; q = U.spec_from_file_location('opn', glob.glob(str(H.parent/'E-0651-*/open.py'))[0]); P = U.module_from_spec(q); q.loader.exec_module(P)
FINAL = pathlib.Path(glob.glob(str(H.parent/'E-0691-*/raw/final'))[0]); LAND = pathlib.Path('/mnt/work/airaider/assets/v6/land/plains')
P.RAW = H/'raw/open'; (P.RAW/'pics/rooms').mkdir(parents=True, exist_ok=True); (H/'raw/cut').mkdir(exist_ok=True); (H/'raw/look').mkdir(exist_ok=True)
def shift(a, b):   # how far the new picture stands from the usual one, by its edges
    g = lambda i: (lambda x: np.hypot(np.diff(x, axis=0, prepend=0), np.diff(x, axis=1, prepend=0)))(np.asarray(i.convert('L')).astype(float)); A, B = g(a), g(b); f = np.fft.ifft2(np.fft.fft2(A-A.mean())*np.conj(np.fft.fft2(B-B.mean()))).real; y, x = np.unravel_index(f.argmax(), f.shape); return (x+887) % 1774-887, (y+443) % 887-443
def cut(name):   # (flecks that hang loose in the sky go too) bare twigs and white blossom on the key colour: how much magenta is mixed into a pixel is how see-through it is; nothing near the opening is purple in spring or winter
    a = np.asarray(Image.open(P.RAW/f'pics/rooms/{name}.png').convert('RGB')).astype(float); d = np.sqrt(((a-[255, 0, 255])**2).sum(-1)); K = np.median(a[d < 60], 0); full = min(K[0], K[2])-K[1]
    lab, n = P.N.label(d < 90); core = (P.N.sum(d < 48, lab, range(n+1)) >= 5)[lab] & (lab > 0); near = P.N.distance_transform_edt(~core) < 160
    ex = np.minimum(a[..., 0], a[..., 2])-a[..., 1]; m = np.where(near, np.clip((ex-14)/(full*.9-14), 0, 1), 0); al = 1-m; F = np.where(al[..., None] > .04, (a-m[..., None]*K)/np.maximum(al[..., None], .04), 0).clip(0, 255)
    e = np.where(near, np.maximum(np.minimum(F[..., 0], F[..., 2])-F[..., 1], 0), 0); F[..., 0] -= e; F[..., 2] -= e; al = np.where(al < .06, 0, al); pl, pn = P.N.label(al > 0, np.ones((3, 3))); al[(P.N.sum(al, pl, range(pn+1)) < 220)[pl]] = 0; solid = al > .9; k = P.N.distance_transform_edt(~solid, return_distances=False, return_indices=True); thin = (al < .5); F[thin] = F[k[0], k[1]][thin]
    left = ((F[..., 0]-F[..., 1] > 70) & (F[..., 2]-F[..., 1] > 70) & (al > .5)).mean(); return Image.fromarray(np.dstack([F, al*255]).clip(0, 255).astype('uint8'), 'RGBA'), float((al < .5).mean()), float(left)
for i in sys.argv[1:] or [p.stem for p in sorted((H/'raw/pics').glob('*.png'))]:
    room, season = i.rsplit('-', 1); im = Image.open(H/f'raw/pics/{i}.png').convert('RGB'); size = im.size; im = im.resize((1774, 887), Image.LANCZOS); old = Image.open(FINAL/f'{room}.png').convert('RGB')
    print(i, size, 'moved', shift(old, im), end=' ')
    if room.startswith('port'): im.save(H/f'raw/cut/{i}.webp', quality=95); im.save(H/f'raw/look/{i}.webp', quality=92); print(); continue
    im.save(P.RAW/f'pics/rooms/{i}.png'); P.GLASSLESS = (i,); c, see, left = cut(i) if season in ('spring', 'winter') else P.cut(i); c.save(H/f'raw/cut/{i}.webp', quality=95, alpha_quality=100, exact=True)
    was = np.asarray(Image.open(f'/mnt/work/airaider/assets/v6/fort/rooms/{room}.webp').convert('RGBA'))[..., 3]; print(f'open {see:.1%}, usual {(was < 128).mean():.1%}, magenta left {left:.2%}')
    L = Image.new('RGBA', (1774, 887), (188, 214, 232, 255)); g = Image.open(LAND/f'{season}-ground.webp').convert('RGBA'); k = 1774/g.width; g = g.resize((1774, round(g.height*k))); L.alpha_composite(g, (0, 0)) if g.height >= 887 else L.alpha_composite(g, (0, 887-g.height)); L.alpha_composite(c); L.convert('RGB').save(H/f'raw/look/{i}.webp', quality=92)
