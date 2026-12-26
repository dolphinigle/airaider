"""Round 12: (1) the End Week button: the carved red frame drawn in bar-q, nine-sliced to any size, red between with a printer's grain -> button(w, h), raw/look/bar-ew.png; (2) bar-p's things set slim and evenly, with bar-q's tug of war -> raw/look/w-bar-p.png, w-screen-p.jpg, w-at.json. python3 join5.py"""
import json, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
Q = Image.open('raw/pics/bar-q.png').convert('RGB'); PP = Image.open('raw/pics/bar-p.png').convert('RGB'); rng = np.random.default_rng(5)
def redbox(im, x0, y0, x1, y1): # the button itself inside a rough box
    a = np.asarray(im.crop((x0, y0, x1, y1))).astype(int); m = (a[..., 0] - a[..., 1] > 60) & (a[..., 0] > 90); L, n = nd.label(nd.binary_closing(m, iterations=3)); i = 1 + int(np.argmax(nd.sum(m, L, range(1, n + 1)))); s = nd.find_objects(L)[i - 1]; return x0 + s[1].start, y0 + s[0].start, x0 + s[1].stop, y0 + s[0].stop
def button(w, h, ink=5):
    b = redbox(Q, 1840, 430, 2170, 620); src = Q.crop((b[0] - ink, b[1] - ink, min(b[2] + ink, 2171), b[3] + ink)); z = h / src.height; src = src.resize((round(src.width * z), h), Image.LANCZOS); s = np.asarray(src).astype(float); c = max(9, round(h * .24)); mid = np.median(s[c:-c, c:c + 5].reshape(-1, 3), 0); reds = s[c:-c, c:-c].reshape(-1, 3); reds = reds[(reds[:, 0] - reds[:, 1] > 60)]; red = np.median(reds, 0) if len(reds) else mid
    o = np.zeros((h, w, 3)); g = nd.gaussian_filter(rng.normal(0, 1, (h, w)), (.7, 3)); o[:] = red; o += (g / g.std() * 5)[..., None]
    def run(e, n): # an edge without the words: its middle colours drawn along
        return np.repeat(np.median(e, 1, keepdims=True), n, 1)
    o[:c, c:w - c] = np.where(np.arange(c)[:, None, None] < c * .62, run(s[:c, c:-c], w - 2 * c), o[:c, c:w - c]); o[-c:, c:w - c] = np.where(np.arange(c)[::-1][:, None, None] < c * .62, run(s[-c:, c:-c], w - 2 * c), o[-c:, c:w - c])
    lf = np.repeat(np.median(s[c:-c, :c], 0, keepdims=True), h - 2 * c, 0); rt = np.repeat(np.median(s[c:-c, -c:], 0, keepdims=True), h - 2 * c, 0); o[c:h - c, :c] = lf; o[c:h - c, -c:] = rt
    o[:c, :c] = s[:c, :c]; o[:c, -c:] = s[:c, -c:]; o[-c:, :c] = s[-c:, :c]; o[-c:, -c:] = s[-c:, -c:]; print('button', b, 'from', src.size, 'red', red.round()); return Image.fromarray(o.clip(0, 255).astype('u1'))
def ratio(im, box, z, HT, lift=.93, only=False): # ink on paper as a factor; paper and a pale landscape go to 1
    q = np.asarray(im.crop(box)).astype(float); f = q.reshape(-1, 3); p = np.median(f[f.min(1) > np.percentile(f.min(1), 60)], 0); k = np.clip(q / p / lift, 0, 1)
    if only: m = nd.binary_fill_holes(nd.binary_closing(np.pad((q / p).min(2) < .5, 6), iterations=3))[6:-6, 6:-6]; m = nd.binary_opening(m, iterations=1); L, n = nd.label(m); dark = q.max(2) < 80; m = np.isin(L, 1 + np.where((nd.sum(m, L, range(1, n + 1)) > 600) & (nd.mean(dark, L, range(1, n + 1)) > .2))[0]); m = nd.gaussian_filter(nd.binary_dilation(m, iterations=1).astype(float), .8)[..., None]; k = k * m + 1 - m # only what has a dark outline: the pale landscape goes
    im2 = [Image.fromarray(k[..., i].astype('f4')).resize((round(k.shape[1] * z), round(k.shape[0] * z)), Image.LANCZOS) for i in range(3)]; k = np.stack([np.asarray(i) for i in im2], 2).clip(0, 1); o = np.ones((HT, k.shape[1], 3)); t = (HT - k.shape[0]) // 2 - 1; a = max(t, 0); o[a:a + k.shape[0] - max(-t, 0)] = k[max(-t, 0):max(-t, 0) + HT - a]; return o
if __name__ == '__main__':
    button(214, 54).save('raw/look/bar-ew.png'); k = button(432, 128); m = np.asarray(k).min(2) > 120; L, _ = nd.label(m); e = set(np.unique(np.concatenate([L[0], L[-1], L[:, 0], L[:, -1]]))) - {0}; al = nd.gaussian_filter((~nd.binary_dilation(np.isin(L, list(e)), iterations=2)).astype(float), .8); k = k.convert('RGBA'); k.putalpha(Image.fromarray((al * 255).astype('u1'))); k.crop(k.getbbox()).save('raw/look/sign-ew.png'); print('sign', k.getbbox(), 'clear', round(float((al < .5).mean()), 3)) # the hanging sign, twice its size
    raise SystemExit # below: round 12's bar, long replaced; it wrote over join7.py's w-bar-p
    W, HT, E, B = 1920, 60, 20, 208; z = .46; u, d = (244, 384), (576, 716)
    T = [[('p', 12, 262, u, 'Week 14, autumn')], [('p', 308, 414, u, 'Prestige tier 3'), ('p', 454, 696, u, 'Gold'), ('p', 706, 884, u, 'Free Prestige: 46, 6 more after this week')], [('p', 925, 1186, u, "The mercs' average Morale: 7.5, 0.3 more after this week"), ('p', 1232, 1522, u, 'Manpower: 16 of 18 used')],
         [('p', 5, 192, d, "The thralls' average Terror: 5.6, 0.2 less after this week"), ('p', 221, 366, d, 'Captives: 3, in 4 cells')], [('q', 573, 1290, (430, 606), "Control 12 against the thralls' Defiance 9: held")], [('p', 922, 1026, d, 'Next: a raid on the fort, in 2 weeks'), ('p', 1051, 1129, d, '2 injured'), ('p', 1153, 1223, d, '1 merc will leave soon')], [('p', 1245, 1297, d, 'Settings')]]
    G = [[ratio(PP if t[0] == 'p' else Q, (t[1], t[3][0], t[2], t[3][1]), z if t[0] == 'p' else 54 / 176, HT, .93 if t[0] == 'p' else .8, t[0] == 'q') for t in g] for g in T]; n = sum(map(len, G)); free = W - B - 2 * E - sum(k.shape[1] for g in G for k in g); w = free / (n - len(G) + 2 * (len(G) - 1)); print('things', n, 'free', free, 'gap', round(w)); assert w > 10
    base = np.asarray(Image.open('raw/look/bar-paper.png').convert('RGB').resize((W, HT), Image.LANCZOS)).astype(float); O = base.copy(); x = E; at = []
    for i, g in enumerate(G):
        for j, k in enumerate(g): a = round(x); O[:, a:a + k.shape[1]] *= k; at.append((a, a + k.shape[1], T[i][j][-1])); x += k.shape[1] + (w if j < len(g) - 1 else 0)
        if i < len(G) - 1: c = round(x + w); O[13:HT - 14, c:c + 2] = O[13:HT - 14, c:c + 2] * .45 + np.array([110, 80, 48]) * .55; x += 2 * w
    O[:, W - B:] = np.asarray(button(B, HT)); im = Image.fromarray(O.clip(0, 255).astype('u1')); im.save('raw/look/w-bar-p.png'); json.dump(at, open('raw/look/w-at.json', 'w')); print([(a, b) for a, b, _ in at])
