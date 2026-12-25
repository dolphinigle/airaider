"""Cuts the sheets into icons (raw/cut/ID-n.webp) and builds the page's folder: python3 page.py OUT"""
import json, os, sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.abspath(__file__))); out = sys.argv[1]; os.makedirs(out + '/i', exist_ok=True)
SH = dict([('ic-a', (4, 4)), ('ic-b', (4, 4)), ('ic-c', (4, 4)), ('bld', (3, 4)), ('tile', (3, 3))])
for k, (R, C) in SH.items():
    im = Image.open(f'raw/pics/{k}.png').convert('RGBA'); a = np.array(im)[..., 3]; W, H = im.size
    lab, n = nd.label(nd.binary_dilation(a > 40, iterations=6)); cell = np.zeros(n + 1, int) - 1; size = nd.sum(a > 40, lab, range(n + 1))
    for j, (y, x) in enumerate(nd.center_of_mass(a > 40, lab, range(1, n + 1)), 1):
        if size[j] > 300: cell[j] = min(R - 1, int(y * R / H)) * C + min(C - 1, int(x * C / W))
    m = cell[lab]; big = [(size[1:][cell[1:] == c]).max(initial=0) for c in range(R * C)]
    print(k, im.size, 'clear', round(float((a < 5).mean()), 2), 'half', round(float(((a > 20) & (a < 235)).mean()), 3), 'edge', int((np.r_[a[0], a[-1], a[:, 0], a[:, -1]] > 40).sum()), 'pieces', n, 'largest merged?', max(big) > 1.8 * np.median(big))
    for c in range(R * C):
        ys, xs = np.where((m == c) & (a > 40))
        if not len(ys): print('  EMPTY', c); continue
        px = np.array(im); px[m != c] = 0; b = Image.fromarray(px).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); s = int(max(b.size) * 1.08); q = Image.new('RGBA', (s, s)); q.paste(b, ((s - b.width) // 2, (s - b.height) // 2)); q = q.resize((384, 384), Image.LANCZOS); q.save(f'{out}/i/{k}-{c}.webp', quality=92)
        if k[:2] == 'ic' or k == 'bld':  # the same with a thin rim of paper, for dark panels
            al = q.split()[3].point(lambda v: 255 if v > 90 else 0).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(1.5)); r = Image.new('RGBA', q.size, (243, 233, 211, 0)); r.putalpha(al); r.alpha_composite(q); r.save(f'{out}/i/{k}-{c}-r.webp', quality=92)
# one file: the pictures go into the page as data
import base64, io
P = {}
for f in sorted(os.listdir(out + '/i')):
    q = Image.open(f'{out}/i/{f}'); q = q.resize((128, 128), Image.LANCZOS) if '-r.' in f else q; b = io.BytesIO(); q.save(b, 'webp', quality=90); P['i/' + f] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
h = open('page.html').read().replace("<script>{\n", "<script>{\nconst P=" + json.dumps(P, separators=(',', ':')) + ";\n", 1)
h = h.replace('src="i/${k}-${i}${r?\'-r\':\'\'}.webp"', 'src="${P[`i/${k}-${i}${r?\'-r\':\'\'}.webp`]}"').replace('<img src="i/${k}-${i}.webp"', '<img src="${P[`i/${k}-${i}.webp`]}"').replace('.src=b.dataset.z', '.src=P[b.dataset.z]')
open(out + '/index.html', 'w').write(h); print(len(h) // 1024, 'KB', len(P), 'pictures')
