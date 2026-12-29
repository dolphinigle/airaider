"""Large copies for the zoom: the entries a page opens with (raw/page/big.json, pick.mjs) and all Wolfkin men -> raw/page/b/*.webp and raw/page/big.js. nice python3 mock/big.py"""
import json, os, shutil; from multiprocessing import Pool; from PIL import Image; import numpy as np
import webp_open   # a finished picture may be WebP only
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); KEY = dict(events='ev', enemies='en', relics='re', curios='cu', places='pl', people='pe'); P = {k: json.load(open(f'raw/page/paths-{k}.json')) for k in KEY.values()}
S = {(KEY[a], int(i)) for a, i in (x.split('-') for x in json.load(open('raw/page/big.json'))) if a in KEY} | {('pe', i) for i, f in enumerate(P['pe']) if '/wolfkin-man/' in f and '/thrall' not in f}
CELL = dict(pe=(612, 816), en=(640, 640), ev=(840, 560), pl=(840, 480), re=(440, 440), cu=(440, 440))
def one(j):   # sixteen on a sheet, 4 x 4
    k, n, L = j; w, h = CELL[k]; al = k in ('re', 'cu'); S = Image.new('RGBA' if al else 'RGB', (w * 4, h * ((len(L) + 3) // 4)), (0, 0, 0, 0) if al else 0)
    for q, i in enumerate(L):
        im = Image.open(P[k][i])
        if al: im = im.convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((w, h), Image.LANCZOS)
        else:
            if k == 'pl' and im.mode == 'RGBA': g = Image.fromarray(np.linspace((150, 186, 206), (240, 228, 200), im.height).astype('uint8')[:, None, :]).resize(im.size); g.paste(im, (0, 0), im); im = g   # the sky is cut out
            im = im.convert('RGB')
            if k == 'pe': a = np.asarray(im).astype(int); a = a[:, im.width // 2:]; m = np.nonzero((np.minimum(a[..., 0], a[..., 2]) - a[..., 1] > 70).mean(0) > .2)[0]; im = im.crop((0, 0, min(im.width * 936 // 1254, im.width // 2 + int(m[0]) - 5 if len(m) else im.width), im.height))   # the faces' magenta starts at another place in each picture
            z = max(w / im.width, h / im.height); im = im.resize((round(im.width * z), round(im.height * z)), Image.LANCZOS); x, y = (im.width - w) // 2, 0 if k == 'pe' else (im.height - h) // 2; im = im.crop((x, y, x + w, y + h))
        S.paste(im, (q % 4 * w + (w - im.width) // 2, q // 4 * h + (h - im.height) // 2))
    S.save(f'raw/page/b/{k}{n}.webp', quality=46, method=4)
if __name__ == '__main__':
    shutil.rmtree('raw/page/b', ignore_errors=True); os.makedirs('raw/page/b'); J = []; B = {}
    for k in CELL:
        L = sorted(i for a, i in S if a == k); B[k] = L; J += [(k, n // 16, L[n:n + 16]) for n in range(0, len(L), 16)]
    with Pool(3) as p: p.map(one, J)
    open('raw/page/big.js', 'w').write('window.BIGL=' + json.dumps(B, separators=(',', ':'))); print(len(S), 'pictures on', len(J), 'sheets', sum(os.path.getsize('raw/page/b/' + f) for f in os.listdir('raw/page/b')) >> 20, 'MB')
