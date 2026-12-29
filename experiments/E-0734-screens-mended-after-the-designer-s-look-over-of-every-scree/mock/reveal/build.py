"""python3 mock/reveal/build.py -> mock/play/reveal.html, reveal-art.js, reveal-1..6.jpg: the accepted reveal pictures with new texts on their black see-through cards"""
import base64, glob, io, json, os, shutil; import numpy as np; from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/../..'); O = 'mock/play/'; C = glob.glob('../E-0670-*')[0]; W = json.load(open(C + '/where.json')); D = '../../docs/img/concept-art/opening/'
SA = 'Strength Dexterity Intelligence Charisma Constitution Melee Ranged Nature Survival Artistry Roguery Negotiation Athletics Magic Lore Spirit'.split() + ['Animal Handling']
K = {n: 'Skills and attributes / ' + n for n in SA}; K |= {n: 'Personality and mood / ' + n for n in 'Zealous Chaste Greedy Quiet Kind Lustful Humble Patient Optimist Gregarious Pessimist'.split()}
K |= {n: 'Backgrounds / ' + n for n in ('Hunter', 'Thief', 'Scholar')}; K |= {n: 'Fighting styles / ' + n for n in ('Bow', 'Throwing', 'Dark')}; K |= {n: 'Peoples, bodies, marks / ' + n for n in ('Elf', 'Wolfkin', 'Westerner', 'Man', 'Woman')}
def b64(im, z=130): im = im.convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((z, z), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=88); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
A = {n: b64(Image.open(f'{C}/raw/cut/{W[k]}-r.webp')) for n, k in K.items()}; S = glob.glob('../E-0732-*')[0] + '/mock/art/sy-4-'; A |= {k: b64(Image.open(S + k + '.webp')) for k in ('merc', 'captive')}
open(O + 'reveal-art.js', 'w').write('const RA=' + json.dumps(A) + ';'); shutil.copy('mock/reveal/reveal.html', O)
B = {'2': [(50, 868, 416, 152), (726, 868, 388, 152)], '3': [(822, 510, 1068, 496)], '4': [(570, 696, 762, 302)], '5': [(832, 532, 1062, 480)], '6': [(20, 586, 378, 468), (392, 586, 364, 290), (754, 586, 370, 468), (1122, 586, 374, 468), (1494, 586, 404, 468)]}   # the cards' places, as in reveal.html
def clear(im, boxes):   # the old card out: its place filled from what surrounds it, so the new one can be see-through
    a = np.array(im).astype(float); H, W2 = a.shape[:2]; m = np.zeros((H, W2), bool)
    for x, y, w, h in boxes: m[y + 2:y + h - 2, x + 2:x + w - 2] = True
    z = 8; h8, w8 = H // z, W2 // z; k = (~m).astype(float); red = lambda v: v[:h8 * z, :w8 * z].reshape(h8, z, w8, z).mean((1, 3)); ks = red(k); A8 = np.stack([red(a[..., c] * k) / np.maximum(ks, 1e-6) for c in range(3)], -1); hole = ks < .05; A8[hole] = A8[~hole].mean(0)
    for _ in range(1500): p = np.pad(A8, ((1, 1), (1, 1), (0, 0)), mode='edge'); v = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 4; A8[hole] = v[hole]
    f = np.array(Image.fromarray(np.clip(A8, 0, 255).astype('uint8')).resize((W2, H), Image.BICUBIC)); out = np.array(im); out[m] = f[m]; return Image.fromarray(out)
for f in sorted(glob.glob(D + 'reveal-[1-6]-*.jpg')): n = os.path.basename(f)[7]; im = Image.open(f).convert('RGB'); (clear(im, B[n]) if n in B else im).save(O + f'reveal-{n}.jpg', quality=93)
