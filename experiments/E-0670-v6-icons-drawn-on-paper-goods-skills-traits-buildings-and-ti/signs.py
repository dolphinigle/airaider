"""Puts each building's plain icon on its family's empty sign: python3 signs.py -> raw/cut/on-NAME.webp and -r (paper rim for dark panels), raw/cut/sign-FAMILY.webp"""
import os, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
import prompts as p, rest
from all import cut
Z = 768  # the sign's square while working; saved at 384
def key(n): return n.lower().replace(' ', '-').replace("'", '')
def rim(q, w, blur): al = q.split()[3].point(lambda v: 255 if v > 90 else 0).filter(ImageFilter.MaxFilter(w)).filter(ImageFilter.GaussianBlur(blur)); r = Image.new('RGBA', q.size, (243, 233, 211, 0)); r.putalpha(al); r.alpha_composite(q); return r
def face(s):
    """The plain painted face of the board, by its colour (no chains, bar, rim, fringe or bark), as a mask, and its middle"""
    px = np.asarray(s).astype(int); a = px[..., 3] > 200; y0, x0 = [int(v.mean()) for v in np.where(a)]; y0 += int(Z * .08); w = int(Z * .1)
    mid = np.median(px[y0 - w:y0 + w, x0 - w:x0 + w, :3].reshape(-1, 3), axis=0); b = a & (np.abs(px[..., :3] - mid).max(2) < 34); b = nd.binary_closing(np.pad(b, 40), iterations=9)[40:-40, 40:-40]; b = nd.binary_opening(b, iterations=14)
    lab, n = nd.label(b); k = 1 + int(np.argmax(nd.sum(b, lab, range(1, n + 1)))); b = nd.binary_fill_holes(lab == k)
    d = nd.distance_transform_cdt(np.pad(b, 1), 'chessboard')[1:-1, 1:-1]; ys, xs = np.where(d >= d.max() - 2); return b, (float(ys.mean()), float(xs.mean()))
def fits(m, b, c, z):
    h, w = max(1, round(m.shape[0] * z)), max(1, round(m.shape[1] * z)); y, x = round(c[0] - h / 2), round(c[1] - w / 2)
    if y < 0 or x < 0 or y + h > Z or x + w > Z: return False
    q = np.asarray(Image.fromarray(m).resize((w, h), Image.NEAREST)); return not (q & ~b[y:y + h, x:x + w]).any()
def main():
    for k in ['sg-0', 'sg-1'] + [f'b-{i:02}' for i in range(14)] + [f'n-{i}' for i in range(5)] + ['n-t']: m = cut(k); m and print(m)
    S = {f: Image.open(f'raw/cut/sg-{i // 4}-{i % 4}.webp').convert('RGBA') for i, (f, _) in enumerate(p.SIGN)}; small = []
    for f, s in S.items(): s.save(f'raw/cut/sign-{f}.webp', quality=92); rim(s, 15, 1.5).save(f'raw/cut/sign-{f}-r.webp', quality=92)
    for fam, N in rest.FAMS.items():
        f = fam[2:5]; s = S[f].resize((Z, Z), Image.LANCZOS); b, c = face(s); print(f, 'face', round(float(b.sum() / (np.asarray(s)[..., 3] > 60).sum()), 2), 'middle', [round(v / Z, 2) for v in c]); Image.fromarray((b * 255).astype('uint8')).resize((200, 200)).save(f'raw/contact/face-{f}.png'); b = nd.binary_erosion(b, iterations=int(Z * .028))
        for n in N:
            i = p.BLD.index(n); o = Image.open(f'raw/cut/b-{i % 14:02}-{i // 14}.webp').convert('RGBA'); o = o.crop(o.getbbox()); m = np.asarray(o)[..., 3] > 60; lo, hi = .1, 2.5
            for _ in range(12): z = (lo + hi) / 2; lo, hi = (z, hi) if fits(m, b, c, z) else (lo, z)
            o = o.resize((round(o.width * lo), round(o.height * lo)), Image.LANCZOS); q = Image.new('RGBA', (Z, Z)); q.paste(o, (round(c[1] - o.width / 2), round(c[0] - o.height / 2)))
            if f != 'wrk': q = rim(q, 27 if f == 'cap' else 13, 1.2)  # a thin line of paper, so any colour stands out on a coloured board; thicker on the iron plate, for iron things
            r = s.copy(); r.alpha_composite(q); r = r.resize((384, 384), Image.LANCZOS); r.save(f'raw/cut/on-{key(n)}.webp', quality=92); rim(r, 15, 1.5).save(f'raw/cut/on-{key(n)}-r.webp', quality=92); small.append((round(float((np.asarray(q)[..., 3] > 60).sum() / (np.asarray(s)[..., 3] > 60).sum()), 2), n))
    print('smallest on their boards', sorted(small)[:8])
if __name__ == '__main__': main()
