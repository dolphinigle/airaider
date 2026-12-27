"""The plan for the thrall week (57) of the report, in week 1's places: the content of the accepted dark picture (screens/week-2-thrall-company.jpg), the woodcuts, icons and tiles of the accepted page (week-t-aa) -> mock/thrall/i/*.png, index.html; then node mock/thrall_plan.mjs -> raw/plan/week-57.png
python3 mock/thrall_plan.py"""
import glob, json, os, shutil, numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); O = 'mock/thrall/i/'; os.makedirs(O, exist_ok=True)
A = np.asarray(Image.open('raw/pics/week-t-aa.png').convert('RGB')).astype(float); P = np.array([253., 245, 228]); old = Image.open('../../docs/img/concept-art/screens/week-2-thrall-company.jpg').convert('RGB'); I0 = glob.glob('../E-0670-*')[0] + '/'; W = json.load(open(I0 + 'where.json'))
def cut(k, box, *bare): # a piece of the accepted page on white (it multiplies into the paper); bare = places in it that are another thing's
    a = A.copy()
    for x0, y0, x1, y1 in bare: a[y0:y1, x0:x1] = P
    x0, y0, x1, y1 = box; z = np.clip(a[y0:y1, x0:x1] / P, 0, 1); z = np.where(z.min(2, keepdims=True) > .955, 1, z); Image.fromarray((z * 255).astype('u1')).save(f'{O}{k}.png')
cut('w-scales', (24, 355, 419, 424), (24, 340, 118, 385), (366, 340, 419, 384), (52, 416, 84, 424)); cut('w-castle', (30, 600, 418, 647), (36, 638, 96, 647)); cut('w-tools', (452, 398, 1084, 441)); cut('w-cart', (1130, 283, 1646, 315)); cut('w-logs', (1131, 386, 1644, 429)); cut('w-forest', (1128, 712, 1646, 797)); cut('w-land', (452, 652, 1084, 772)); cut('w-v1', (425, 22, 447, 800)); cut('w-v2', (1091, 22, 1112, 800))
cut('coin', (38, 90, 105, 156)); cut('flag', (41, 163, 87, 218)); cut('scales', (35, 223, 95, 276)); cut('bag', (39, 282, 90, 336)); cut('gem', (39, 422, 93, 480)); cut('chest', (208, 494, 252, 537)); cut('glass', (1239, 454, 1271, 497)); cut('smile', (39, 640, 95, 694)); cut('coin2', (1417, 139, 1459, 182)); cut('bed', (1013, 482, 1058, 518)); cut('up', (344, 436, 370, 464)); cut('arrow', (1226, 338, 1254, 364)); cut('hammer', (757, 262, 807, 310)); cut('button', (1388, 814, 1648, 911))
cut('b2-farm', (453, 813, 555, 886)); X = [558, 660, 764, 868, 970, 1076, 1179, 1284]
for k, x in zip('kitchen brewery lodge tailor mine smithy lab yard'.split(), X): cut('b2-' + k, (x, 816, min(x + 102, 1380), 886))
F = dict(olek=(604, 112, 746, 264), drust=(782, 112, 918, 264), corr=(954, 112, 1092, 264), varn=(822, 522, 922, 606), kass=(953, 522, 1050, 606), rurik=(593, 814, 659, 873), hamid=(956, 712, 1030, 763), kaya=(1359, 299, 1421, 357), grusk=(1360, 409, 1424, 467), man=(1703, 409, 1766, 467), nadia=(1366, 637, 1450, 717), freya=(1481, 637, 1560, 717), vosk=(1841, 826, 1902, 887), gerda=(1925, 826, 1988, 887), quest=(1355, 121, 1568, 260), chest4=(1722, 246, 1798, 330))
T = dict(olek=(150, 196, 150), drust=(178, 204, 158), corr=(214, 211, 203), varn=(158, 196, 186), kass=(158, 196, 186), rurik=(170, 196, 226), hamid=(158, 196, 186), kaya=(158, 196, 186), grusk=(150, 196, 150), man=(170, 196, 226), nadia=(170, 196, 226), freya=(170, 196, 226), vosk=(150, 196, 150), gerda=(150, 196, 150)) # behind a face: the tint of its rarity, in place of the old cream
from scipy import ndimage as nd
for k, b in F.items():
    i = old.crop(b)
    if k in T:
        z = np.asarray(i).astype(float); m = (np.abs(z - (240, 224, 196)).max(2) < 34); l, n = nd.label(m); e = set(l[0]) | set(l[:len(l) // 2, 0]) | set(l[:len(l) // 2, -1]); m = np.isin(l, list(e - {0})); s = nd.gaussian_filter(nd.binary_dilation(m).astype(float), .7)[..., None]; i = Image.fromarray((z * (1 - s) + np.array(T[k]) * s).astype('u1')); print(k, 'ground', round(float(m.mean()), 2))
    i.save(f'{O}f-{k}.png')
for k, f in dict(orsa='orc-woman--thrall-nature-4-f1', ember='dragonkin-woman--elemental-4-f1').items(): Image.open(f'raw/faces/{f}.webp').convert('RGBA').save(f'{O}f-{k}.png'); print(k, Image.open(f'raw/faces/{f}.webp').size)
for k in 'terror control defy lock hurt k-nature k-survival k-alchemy k-crafting k-doctor k-leadership k-intimidation g-ore b-mine'.split(): Image.open(f'mock/onepaper/i/{k}.webp').save(f'{O}{k}.png')
for k in 'Gruel Rags Lye'.split(): Image.open(f"{I0}raw/cut/{W['Goods / ' + k]}.webp").convert('RGBA').resize((120, 120), Image.LANCZOS).save(f'{O}g-{k.lower()}.png')
if os.path.exists('raw/pics/thin-chain-2.png'):
    for k, f in (('w-chain', 'thin-chain-2'), ('title', 'title-57')):
        i = Image.open(f'raw/pics/{f}.png').convert('RGB'); z = np.asarray(i).astype(int); m = z.min(2) < 220; r, c = np.where(m.sum(1) > 2)[0], np.where(m.sum(0) > 2)[0]; i = i.crop((c[0], r[0], c[-1] + 1, r[-1] + 1)); z = np.asarray(i).astype(float)
        if k == 'w-chain': m = z.min(2) < 215; d = 255 - z; ink = np.array([.700, .577, .453]) * 255; z = np.clip(255 - d * ((255 - ink) / d[m].mean(0)), 0, 255)
        Image.fromarray(z.astype('u1')).save(f'{O}{k}.png'); print(k, i.size, 'high at 508 wide:', round(508 * i.height / i.width))
shutil.copy('mock/onepaper/mw.woff2', 'mock/thrall/mw.woff2')
