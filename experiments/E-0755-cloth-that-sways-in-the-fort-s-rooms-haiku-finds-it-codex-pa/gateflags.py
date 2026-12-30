"""The Gate has no flags of its own: the player's hangs there (D-1103 points 3908, 3926: Gate tiers 1 to 4, Guild Hall tiers 2 and 3).
  python3 -B gateflags.py  -> the bare rooms (cut.py's raw/cut/<room>-bare.png) into v6/fort/rooms; v6/fort/rooms/flags.json (where the player's flag hangs); raw/cut/<room>-flag.json for the page, with a company flag hung there and swaying"""
import sys, os, json, glob, math; import numpy as np; from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../E-0744-*')[0]); from sway import part, url
A = H + '/../../v6/'; W, HH = 1774, 887; L = Image.LANCZOS; J = json.load(open(A + 'flag/flags.json')); C = {c['name']: tuple(int(c['hex'][i:i + 2], 16) for i in (1, 3, 5)) for c in J['colours']}; INK = (43, 23, 18); S = J['cloth']['long']      # the long banner (point 3909)
# the cloth's upper edge, from its left to its right corner, on the bare rod or rope; measured from the taken-away cloth
AT = {'gate-t1': [((47, 160), (185, 212)), ((1590, 212), (1728, 160))], 'gate-t2': [((57, 47), (217, 47)), ((1557, 47), (1717, 47))], 'gate-t3': [((42, 101), (174, 127)), ((1600, 126), (1732, 97))]}
AT['gate-t4'] = []      # filled in by rods(): the two rods Codex painted in
# the Guild Hall: (left, right, height, format). Its side banners in tier 3 hang on walls seen from the side: the cloth is narrower there, its height stays
HALL = {'guild-hall-t2': [((474, 7), (547, 7), 232, 'long'), ((724, 26), (1050, 26), 217, 'flying'), ((1226, 7), (1299, 7), 232, 'long')],
        'guild-hall-t3': [((126, 0), (240, 0), 352, 'long'), ((395, 114), (449, 133), 268, 'long'), ((1325, 134), (1379, 115), 268, 'long'), ((1533, 0), (1647, 0), 352, 'long')]}
def flag(p, e, c1, c2, c3, z=100, fmt='long'):
    S = J['cloth'][fmt]; w, h = S['size']; k = 3; im = Image.new('RGBA', (w * k, h * k), C[c1] + (255,)); m = Image.open(A + f'flag/patterns/{p}-{fmt}.webp').getchannel('A').resize(im.size, L); im.paste(C[c2] + (255,), (0, 0), m)
    i = Image.open(A + f'flag/emblems/{e}.webp').convert('RGBA'); b = S['emblem_box']; t = S.get('tail', 0); s = min(w * k * b[0] * z / 100 / i.width, (h - t) * k * b[1] * z / 100 / i.height); i = i.resize((round(i.width * s), round(i.height * s)), L); a = np.asarray(i).astype(float); a[..., :3] = np.maximum(a[..., :3] * np.array(C[c3]) / 255, INK); i = Image.fromarray(a.round().astype('uint8'), 'RGBA'); im.alpha_composite(i, ((w * k - i.width) // 2, round(((h - t * .8) * k - i.height) / 2)))
    P = [(0, 0), (w * k, 0), (w * k, h * k), *([(w * k // 2, (h - t) * k)] if t else []), (0, h * k)]; o = Image.new('L', im.size, 0); ImageDraw.Draw(o).polygon(P, fill=255); ImageDraw.Draw(im).line(P + P[:2], fill=INK + (255,), width=10 * k); im.putalpha(o); return im
def hang(F, a, b, h=None):
    """the flat flag with its upper edge from a to b, its sides upright; and how far down each pixel lies"""
    w = b[0] - a[0]; g = (b[1] - a[1]) / w; h = h or w * F.height / F.width; F = F.resize((F.width, round(F.width / w * h)), L); k = F.width / w; im = F.filter(__import__('PIL.ImageFilter', fromlist=['x']).GaussianBlur(k / 3)).transform((W, HH), Image.AFFINE, (k, 0, -a[0] * k, -g * k, k, (g * a[0] - a[1]) * k), Image.BICUBIC); yy, xx = np.mgrid[0:HH, 0:W]; return np.asarray(im), np.clip((yy - a[1] - g * (xx - a[0])) / h, 0, 1), xx
def rods():
    """gate-t4's two rods: only they are taken from the new painting (raw/pics/gate-t4-rods.png), into the usual room and the winter one -> raw/cut/gate-t4*-bare.png, and where the cloth hangs"""
    from scipy import ndimage as nd
    a = np.asarray(Image.open(f'{H}/raw/pics/gate-t4-rods.png').convert('RGB').resize((W, HH), L)).astype(int); b0 = Image.open(__import__('rooms').base('gate-t4')).convert('RGB').resize((W, HH), L); b = np.asarray(b0).astype(int); d = nd.gaussian_filter(np.abs(a - b).max(2).astype(float), 1.2) > 34; out = []; M = np.zeros((HH, W), bool)
    gold = lambda z: (z[..., 0] > 150) & (z[..., 0] - z[..., 2] > 70) & (z[..., 1] > 90)
    for x0, x1 in ((0, 200), (W - 200, W)):      # Codex drew the gold frame behind the rod a little anew too: the whole changed piece of wall goes in
        q = np.zeros_like(d); q[:560, x0:x1] = d[:560, x0:x1]; l, n = nd.label(nd.binary_dilation(q, iterations=5)); s = [int((q & (l == k)).sum()) for k in range(1, n + 1)]; m = l == 1 + int(np.argmax(s)); M |= m
        n_ = (gold(a) & ~nd.binary_dilation(gold(b), iterations=2))[60:240, x0:x1].sum(1); y = 60 + int(np.argmax(nd.uniform_filter1d(n_.astype(float), 7))); c = np.where((gold(a) & ~gold(b))[y - 6:y + 7, x0:x1].any(0))[0] + x0; print('rod', y, c.min(), c.max(), 'gold in its row', int(n_.max())); out.append((int(c.min()), int(c.max()), y))
    s = nd.gaussian_filter(nd.binary_dilation(M, iterations=2).astype(float), 1.2)[..., None]
    for v in ('', '-winter'):
        r = np.asarray(Image.open(f'{A}fort/rooms/gate-t4{v}.webp').convert('RGBA')).astype(float); r[..., :3] = r[..., :3] * (1 - s) + a * s; Image.fromarray(r.round().astype('uint8'), 'RGBA').save(f'{H}/raw/cut/gate-t4{v}-bare.png')
    return out
if __name__ == '__main__':      # python3 -B gateflags.py ROOM..
    f = A + 'fort/rooms/flags.json'; out = json.load(open(f)); out['what'] = "Where the player's flag hangs in a room: the upper edge of the hanging cloth, left and right corner, in pixels of the 1774 x 887 picture; the sides stay upright, so on a slanted rod the cloth is sheared. format: which of the flag's shapes (v6/flag/flags.json cloth); height: how far down it hangs, stretched when it differs from the shape's own. These rooms have no flags of their own (airaider D-1103 points 3908, 3926)"
    AIR = {'gate-t2': .65}; UP = 3; N = J['start']      # tier 2 is a small open court; the edge sits 3 px up on the rod
    for r in sys.argv[1:] or [*AT, *HALL]:
        if r == 'gate-t4' and not AT[r]: AT[r] = json.load(open(H + '/raw/cut/gate-t4-at.json'))
        P = HALL.get(r) or [((a[0], a[1] - UP), (b[0], b[1] - UP), None, 'long') for a, b in AT[r]]; P = [(a, b, h or round((b[0] - a[0]) * J['cloth'][q]['size'][1] / J['cloth'][q]['size'][0]), q) for a, b, h, q in P]; Fs = {q: flag(N['pattern'], N['emblem'], N['cloth'], N['second'], N['emblem_colour'], fmt=q) for q in {p[3] for p in P}}
        for s in ('', '-winter') if r in AT else ('',):
            im = Image.open(f'{H}/raw/cut/{r}{s}-bare.png'); q = f'{A}fort/rooms/{r}{s}.webp'; assert os.path.exists(q) and im.size == (W, HH); im.save(q, 'WEBP', quality=95, method=6, exact=True); out['rooms'][r + s] = [dict(left=a, right=b, height=h, format=q, wind=AIR.get(r, .35)) for a, b, h, q in P]
        X = []; G = np.asarray(Image.open(f'{H}/raw/cut/{r}-bare.png')); g = Image.new('RGB', (W, HH), '#9ab'); g.paste(Image.fromarray(G), (0, 0), Image.fromarray(G))
        for i, (a, b, h, q) in enumerate(P):
            f2, d, xx = hang(Fs[q], a, b, h); m = f2[..., 3] > 127; ph = .75 * d + (xx - a[0]) / 420; pk = float(ph[m].max()); X.append(part(f2[..., :3], m, d, m=30, w2=ph / pk, mode='wave', dir=[0, 1], A=6 if r in AT else 4, k=round(pk, 2), sp=round(1.35 + .37 * i, 2), names=["the player's flag"], z=1)); g.paste(Image.fromarray(f2), (0, 0), Image.fromarray(f2))
        json.dump(dict(room=r, size=[W, HH], still=url(G, 88), plate=url(G, 88), miss=[], wind=AIR.get(r, .35), parts=X), open(f'{H}/raw/cut/{r}-flag.json', 'w')); g.save(f'{H}/raw/tmp/{r}-flag.jpg', quality=93)
    json.dump(out, open(f, 'w'), indent=1); print('ok', list(out['rooms']))
