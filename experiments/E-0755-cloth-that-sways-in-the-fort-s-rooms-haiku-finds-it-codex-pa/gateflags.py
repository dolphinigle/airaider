"""The Gate has no flags of its own: the player's hangs there (D-1103 point 3908).
  python3 -B gateflags.py  -> the bare rooms (cut.py's raw/cut/<room>-bare.png) into v6/fort/rooms; v6/fort/rooms/flags.json (where the player's flag hangs); raw/cut/<room>-flag.json for the page, with a company flag hung there and swaying"""
import sys, os, json, glob, math; import numpy as np; from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../E-0744-*')[0]); from sway import part, url
A = H + '/../../v6/'; W, HH = 1774, 887; L = Image.LANCZOS; J = json.load(open(A + 'flag/flags.json')); C = {c['name']: tuple(int(c['hex'][i:i + 2], 16) for i in (1, 3, 5)) for c in J['colours']}; INK = (43, 23, 18); S = J['cloth']['long']      # the long banner (point 3909)
# the cloth's upper edge, from its left to its right corner, on the bare rod or rope; measured from the taken-away cloth
AT = {'gate-t1': [((47, 160), (185, 212)), ((1590, 212), (1728, 160))], 'gate-t2': [((57, 47), (217, 47)), ((1557, 47), (1717, 47))], 'gate-t3': [((42, 101), (174, 127)), ((1600, 126), (1732, 97))]}
def flag(p, e, c1, c2, c3, z=100):
    w, h = S['size']; k = 3; im = Image.new('RGBA', (w * k, h * k), C[c1] + (255,)); m = Image.open(A + f'flag/patterns/{p}-long.webp').getchannel('A').resize(im.size, L); im.paste(C[c2] + (255,), (0, 0), m)
    i = Image.open(A + f'flag/emblems/{e}.webp').convert('RGBA'); b = S['emblem_box']; t = S['tail']; s = min(w * k * b[0] * z / 100 / i.width, (h - t) * k * b[1] * z / 100 / i.height); i = i.resize((round(i.width * s), round(i.height * s)), L); a = np.asarray(i).astype(float); a[..., :3] = np.maximum(a[..., :3] * np.array(C[c3]) / 255, INK); i = Image.fromarray(a.round().astype('uint8'), 'RGBA'); im.alpha_composite(i, ((w * k - i.width) // 2, round(((h - t * .8) * k - i.height) / 2)))
    P = [(0, 0), (w * k, 0), (w * k, h * k), (w * k // 2, (h - t) * k), (0, h * k)]; o = Image.new('L', im.size, 0); ImageDraw.Draw(o).polygon(P, fill=255); ImageDraw.Draw(im).line(P + P[:2], fill=INK + (255,), width=10 * k); im.putalpha(o); return im
def hang(F, a, b):
    """the flat flag with its upper edge from a to b, its sides upright; and how far down each pixel lies"""
    w = b[0] - a[0]; h = w * S['size'][1] / S['size'][0]; g = (b[1] - a[1]) / w; k = F.width / w; im = F.filter(__import__('PIL.ImageFilter', fromlist=['x']).GaussianBlur(k / 3)).transform((W, HH), Image.AFFINE, (k, 0, -a[0] * k, -g * k, k, (g * a[0] - a[1]) * k), Image.BICUBIC); yy, xx = np.mgrid[0:HH, 0:W]; return np.asarray(im), np.clip((yy - a[1] - g * (xx - a[0])) / h, 0, 1), xx
if __name__ == '__main__':
    out = {'what': "Where the player's flag hangs in a room: the upper edge of the hanging cloth, left and right corner, in pixels of the 1774 x 887 picture; the sides stay upright, so on a slanted rod the cloth is sheared. The Gate has no flags of its own (airaider D-1103 point 3908)", 'rooms': {}}
    AIR = {'gate-t2': .65}; UP = 3      # tier 2 is a small open court; the edge sits 3 px up on the rod
    F = flag(J['start']['pattern'], J['start']['emblem'], J['start']['cloth'], J['start']['second'], J['start']['emblem_colour'])
    for r, P in AT.items():
        P = [((a[0], a[1] - UP), (b[0], b[1] - UP)) for a, b in P]
        for s in ('', '-winter'):
            im = Image.open(f'{H}/raw/cut/{r}{s}-bare.png'); q = f'{A}fort/rooms/{r}{s}.webp'; assert os.path.exists(q) and im.size == (W, HH); im.save(q, 'WEBP', quality=95, method=6, exact=True); out['rooms'][r + s] = [dict(left=a, right=b, wind=AIR.get(r, .35)) for a, b in P]
        X = []; G = np.asarray(Image.open(f'{H}/raw/cut/{r}-bare.png'))
        for i, (a, b) in enumerate(P):
            f, d, xx = hang(F, a, b); m = f[..., 3] > 127; ph = .75 * d + (xx - a[0]) / 420; pk = float(ph[m].max()); X.append(part(f[..., :3], m, d, m=30, w2=ph / pk, mode='wave', dir=[0, 1], A=6, k=round(pk, 2), sp=round(1.35 + .37 * i, 2), names=["the player's flag"], z=1))
        json.dump(dict(room=r, size=[W, HH], still=url(G, 88), plate=url(G, 88), miss=[], wind=AIR.get(r, .35), parts=X), open(f'{H}/raw/cut/{r}-flag.json', 'w')); g = Image.new('RGB', (W, HH), '#9ab'); g.paste(Image.fromarray(G), (0, 0), Image.fromarray(G)); [g.paste(Image.fromarray(z), (0, 0), Image.fromarray(z)) for z in (hang(F, a, b)[0] for a, b in P)]; g.save(f'{H}/raw/tmp/{r}-flag.jpg', quality=93)
    json.dump(out, open(A + 'fort/rooms/flags.json', 'w'), indent=1); print('ok', list(out['rooms']))
