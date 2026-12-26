"""Round 13: bar 2 again (the AI's drawing), every big number one height from end to end, every small one another, icons and numbers scaled apart; the tug of war smaller; the grace weeks beside free Prestige -> raw/look/w-bar-p.png, w-at.json. python3 join6.py"""
import glob, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
from join5 import button, PP, Q
W, HT, E, B, DH, SH = 1920, 60, 20, 208, 28, 19
A = dict(p=np.asarray(PP).astype(float), q=np.asarray(Q).astype(float)); PAP = {k: np.median(v[250:370, 700:706].reshape(-1, 3), 0) if k == 'p' else np.median(v[440:470, 1236:1244].reshape(-1, 3), 0) for k, v in A.items()}
def piece(s, x0, x1, y0, y1, h, dy=0, keep=None): # an ink box brought to h px high -> (factor picture HT high)
    q = A[s][y0 - 2:y1 + 2, x0 - 2:x1 + 2]; k = np.clip(q / PAP[s] / .95, 0, 1); k = k if keep is None else keep(q, k); z = h / (y1 - y0); w, g = max(1, round(k.shape[1] * z)), round(k.shape[0] * z); k = np.stack([np.asarray(Image.fromarray(k[..., i].astype('f4')).resize((w, g), Image.LANCZOS)) for i in range(3)], 2).clip(0, 1); o = np.ones((HT, w, 3)); t = (HT - 3 - g) // 2 + dy; a, b = max(t, 0), min(t + g, HT); o[a:b] = k[a - t:b - t]; return o
def row(*p): # pieces side by side; a number is the gap before the next
    r = []; [r.append(np.ones((HT, x, 3)) if isinstance(x, (int, float)) else x) for x in p]; return np.concatenate(r, 1)
def icon(name, z, turn=0): # an accepted icon (E-0670) given the drawing's dark outline
    d = glob.glob('../E-0670-*')[0] + '/'; f = Image.open(d + 'raw/cut/' + json.load(open(d + 'where.json'))[name] + '.webp').convert('RGBA').rotate(turn, Image.BICUBIC, expand=True); f = f.crop(f.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); f = f.resize((round(f.width * z / f.height), z), Image.LANCZOS); f2 = Image.new('RGBA', (f.width + 4, z + 4)); f2.paste(f, (2, 2)); a = np.asarray(f2).astype(float) / 255; m = a[..., 3] > .5; e = nd.gaussian_filter((nd.binary_dilation(m, iterations=1) & ~nd.binary_erosion(m, iterations=1)).astype(float), .5)[..., None]; k = (a[..., :3] ** 1.2) * a[..., 3:] + 1 - a[..., 3:]; k = k * (1 - e) + np.array([.16, .11, .08]) * e; o = np.ones((HT, k.shape[1], 3)); t = (HT - 3 - k.shape[0]) // 2; o[t:t + k.shape[0]] = k; return o
def people(q, k): # only what has a dark outline: the pale landscape goes
    m = nd.binary_fill_holes(nd.binary_closing(np.pad(k.min(2) < .55, 6), iterations=3))[6:-6, 6:-6]; m = nd.binary_opening(m); L, n = nd.label(m); r = range(1, n + 1); m = np.isin(L, 1 + np.where((nd.sum(m, L, r) > 600) & (nd.mean(q.max(2) < 80, L, r) > .2))[0]); m = nd.gaussian_filter(nd.binary_dilation(m).astype(float), .8)[..., None]; return k * m + 1 - m
big = lambda *b: piece('p', *b, DH); small = lambda x0, x1, y0, y1, h=SH, dy=1: piece('p', x0, x1, y0, y1, h, dy); ic = lambda x0, x1, y0, y1, h: piece('p', x0, x1, y0, y1, h)
T = [[(row(piece('p', 14, 256, 251, 368, 54)), 'Week 14, autumn')],
     [(ic(313, 411, 253, 368, 50), 'Prestige tier 3'), (row(ic(457, 556, 262, 361, 45), 4, big(564, 692, 283, 340)), 'Gold'), (row(ic(707, 768, 270, 351, 40), 4, big(774, 833, 282, 340), 3, small(839, 878, 295, 332)), 'Free Prestige: 46, 6 more after this week'), (row(icon('Time / Grace weeks', 42), 4, big(601, 629, 283, 339), 1, piece('p', 1433, 1455, 280, 350, 33), 1, big(307, 328, 624, 671)), 'Grace: 2 of 3 weeks left. A week short of Prestige spends one instead of hurting Morale')],
     [(row(ic(925, 1032, 250, 370, 50), 4, big(1036, 1109, 284, 340), 3, small(1117, 1183, 296, 332)), "The mercs' average Morale: 7.5, 0.3 more after this week"), (row(ic(1234, 1366, 251, 359, 48), 4, piece('p', 1372, 1519, 281, 342, DH + 2)), 'Manpower: 16 of 18 used')],
     [(row(ic(9, 87, 596, 686, 42), 4, big(89, 143, 615, 672), 3, small(145, 190, 630, 661, 16)), "The thralls' average Terror: 5.6, 0.2 less after this week"), (row(ic(221, 305, 600, 692, 44), 4, big(307, 363, 622, 674)), 'Captives: 3, in 4 cells')],
     [(row(piece('q', 576, 641, 502, 567, DH), 12, piece('q', 646, 1236, 438, 606, 33, 0, people), 12, piece('q', 1247, 1286, 499, 570, DH)), "Control 12 against the thralls' Defiance 9: held")],
     [(row(ic(924, 982, 597, 656, 40), 4, big(987, 1014, 612, 653), 5, small(924, 1024, 667, 691, 15, 5)), 'Next: a raid on the fort, in 2 weeks'), (row(ic(1053, 1105, 615, 677, 38), 4, big(1108, 1127, 624, 670)), '2 injured'), (row(ic(1152, 1204, 611, 674, 40), 4, big(1206, 1221, 627, 668)), '1 merc will leave soon')], [(ic(1246, 1297, 608, 677, 38), 'Settings')]]
n = sum(map(len, T)); free = W - B - 2 * E - sum(k.shape[1] for g in T for k, _ in g); w = free / (n - len(T) + 2 * (len(T) - 1)); print('things', n, 'free', free, 'gap', round(w, 1), 'tug', T[4][0][0].shape[1]); assert w > 9
O = np.asarray(Image.open('raw/look/bar-paper.png').convert('RGB').resize((W, HT), Image.LANCZOS)).astype(float).copy(); x = E; at = []
for i, g in enumerate(T):
    for j, (k, t) in enumerate(g): a = round(x); O[:, a:a + k.shape[1]] *= k; at.append((a, a + k.shape[1], t)); x += k.shape[1] + (w if j < len(g) - 1 else 0)
    if i < len(T) - 1: c = round(x + w); O[13:HT - 14, c:c + 2] = O[13:HT - 14, c:c + 2] * .45 + np.array([110, 80, 48]) * .55; x += 2 * w
O[:, W - B:] = np.asarray(button(B, HT)); Image.fromarray(O.clip(0, 255).astype('u1')).save('raw/look/w-bar-p.png'); json.dump(at, open('raw/look/w-at.json', 'w')); print([(a, b) for a, b, _ in at])
