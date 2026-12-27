"""Cut-outs for the sky page: python3 cut.py <out>  the fort (big-t2, spring and winter, twice the page's size, its cellar's loose rock left out), the forest's layers, the clouds; magenta to transparent"""
import sys, os, glob, json, numpy as np; import earth as E; from PIL import Image, ImageFilter; from scipy import ndimage as N
H = os.path.dirname(os.path.abspath(__file__)); O = sys.argv[1]; os.makedirs(O, exist_ok=True)
def unmix(im, near=0):   # how much magenta is in each pixel: red and blue both above green
    a = np.asarray(im.convert('RGB'), float); k = np.minimum(a[..., 0], a[..., 2])-a[..., 1]; top = np.median(k[k > 170]); k = np.clip((k-near)/(top-12-near), 0, 1)   # each painting's own magenta
    solid = N.binary_dilation(k > .85, iterations=3) | ((k > .22) if near else False); al = np.where(solid, 1-k, 1); al[al < .08] = 0; al[al > .94] = 1   # in the land layers also the small gaps between twigs
    c = np.where(al[..., None] > .02, (a-(1-al[..., None])*[255, 0, 255])/np.maximum(al[..., None], .02), 0); return np.dstack([c.clip(0, 255), al*255]).astype('uint8')
def save(a, n, w=None): im = Image.fromarray(a); im = im.resize((w, round(im.height*w/im.width)), Image.LANCZOS) if w and w != im.width else im; im.save(f'{O}/{n}.webp', quality=88, method=4); print(n, im.size, os.path.getsize(f'{O}/{n}.webp')//1024, 'KB', f'solid {(a[..., 3] > 0).mean():.0%}')
for w in ('', '-winter'):
    a = unmix(Image.open(f'{H}/raw/bare/big-t2{w}.png')); m, g = E.region('tall-t2'+w); m = np.asarray(Image.fromarray((m*255).astype('uint8')).resize((a.shape[1], a.shape[0])).filter(ImageFilter.GaussianBlur(3)), float)/255; a[..., 3] = (a[..., 3]*(1-m)).astype('uint8'); save(a, 'fort'+w)
for k in ('far', 'mid', 'near', 'ground'):
    for s in ('spring', 'summer', 'autumn', 'winter'):
        f = f'{H}/raw/pics/' + (f'lay-far-{s}.png' if k == 'far' else f'sc-{k}-{s}.png')
        a = unmix(Image.open(f), 12); c = a[..., :3].astype(float); over = np.minimum(c[..., 0], c[..., 2])-c[..., 1]; cap = 10 if s == 'winter' else 48; pull = np.clip(over-cap, 0, None); c[..., 0] -= pull; c[..., 2] -= pull; a[..., :3] = c.clip(0, 255).astype('uint8')   # what the magenta left on the twigs
        print(k, s, f'tinted {(pull[a[..., 3] > 60] > 8).mean():.2%}', end='  '); save(a, f'{k}-{s}')
g = unmix(Image.open(f'{H}/raw/pics/sc-ground-summer.png'))[..., 3] > 128; TOP = round(float(np.median(g.argmax(0)))/g.shape[0], 4)   # where the ground's surface lies in its layer
a = unmix(Image.open(f'{H}/raw/pics/clouds-1.png')); lab, n = N.label(N.binary_closing(a[..., 3] > 40, iterations=4)); B = sorted((b for i, b in enumerate(N.find_objects(lab)) if (lab[b] == i+1).sum() > 2500), key=lambda b: (b[0].start//300, b[1].start)); save(a, 'clouds'); json.dump({'clouds': [[b[1].start, b[0].start, b[1].stop-b[1].start, b[0].stop-b[0].start] for b in B], 'rooms': json.load(open(f'{H}/raw/bare/tall-t2.json')), 'line': E.region('tall-t2')[1], 'top': TOP}, open(f'{O}/sky.json', 'w')); print(len(B), 'clouds')
