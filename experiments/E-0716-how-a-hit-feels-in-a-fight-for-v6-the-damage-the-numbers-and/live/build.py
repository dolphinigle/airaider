"""Crit 1 and the Persona crit, live on v6 art: build.py <out folder> [sprites folder] -> index.html (one file). Sprites: cut from the v6 sheets with v5/server/unitart/magenta_key.py (README)"""
import webp_open   # a finished picture may be WebP only
import numpy as np, base64, re, glob, io, json, os, sys; from PIL import Image, ImageEnhance, ImageFilter, ImageOps
H = os.path.dirname(os.path.abspath(__file__)); O = sys.argv[1]; S = sys.argv[2]; D = '/mnt/work/airaider/airaider-data/experiments/'; os.makedirs(O, exist_ok=True)
def uri(im, q=88): b = io.BytesIO(); im.save(b, 'WEBP', quality=q); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
P = {os.path.basename(f)[:-4].replace('-', '_'): uri(Image.open(f), 92) for f in sorted(glob.glob(S + '/*.png'))}
room = Image.open(glob.glob(D + 'E-0676*/raw/pics/q156-r2.[pw]*')[0]); print('room', room.size, room.mode); P['room'] = uri(room.resize((1600, round(1600 * room.height / room.width)), Image.LANCZOS))
face = ImageOps.mirror(Image.open('/mnt/work/airaider/airaider-splash-v6/pics/northerner-man/polearm-3.png').convert('RGB').crop((1000, 688, 1168, 770))) # the angry portrait from brow to nose, turned to the foe, its own paint with more bite
q = np.asarray(face).astype(int); pink = Image.fromarray((((q[..., 0] > 150) & (q[..., 2] > 120) & (q[..., 1] < 130)) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5)); face.paste((190, 12, 24), mask=pink) # the sheet's ground becomes the strip's red
face = ImageEnhance.Contrast(face.resize((1200, 588), Image.LANCZOS)).enhance(1.35).filter(ImageFilter.UnsharpMask(6, 160, 2)); P['eyes'] = uri(face)
font = base64.b64encode(open(H + '/digits.ttf', 'rb').read()).decode() # Merriweather, only the letters a number needs (fontTools.subset)
def fx(f): # a drawn effect: pink is cut away, every pixel is snapped to black, white or the type's colour at twice the size, so the edges stay clean
    im = Image.open(f).convert('RGB'); w, h = im.size; q = np.asarray(im.resize((w * 2, h * 2), Image.LANCZOS)).astype(int); C = np.array([[14, 10, 14], [255, 250, 244], [63, 208, 255], [255, 0, 255]])
    i = np.stack([((q - k) ** 2).sum(2) for k in C]).argmin(0); a = np.dstack([C[np.where(i == 3, 0, i)], (i < 3) * 255]).astype('uint8'); return Image.fromarray(a, 'RGBA').resize((1600, 900), Image.LANCZOS)
for f in sorted(glob.glob(H + '/../raw/fx/*.png')): P['fx_' + os.path.basename(f)[:-4]] = uri(fx(f), 90)
T = [dict(zip(('n', 'what', 'c', 'm', 'l', 'd'), m)) for m in re.findall(r'^\| (\w+) \| ([^|]+) \| ([^|]+) \| `(#\w{6})` \| `(#\w{6})` \| `(#\w{6})` \|', open(H + '/../../../docs/design/damage-types.md').read(), re.M)]; assert len(T) == 6 # the colours come from the core document
D2 = open(H + '/../../../docs/design/damage-types.md').read(); W = {m[0]: m[1:] for m in re.findall(r'^\| (\w+) \| ([^|`]+) \| ([^|`]+) \|$', D2, re.M)}
for x in T: x['r'], x['w'] = W[x['n']]
t = open(H + '/page.html').read().replace('/*TYPES*/', json.dumps(T)).replace('/*IMG*/', json.dumps(P)).replace('/*FONT*/', font); open(O + '/index.html', 'w').write(t); print(list(P), len(t) // 1000, 'kB')
