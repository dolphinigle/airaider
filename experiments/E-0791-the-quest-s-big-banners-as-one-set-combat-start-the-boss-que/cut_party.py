"""E-0791: cut_party.py 1 2 ...: each sheet of six to cut/party-<1..36>.webp, numbers as in party.py. Sheets may come with a soft glow between the six:
alpha under 185 goes, over 225 is whole; loose bits of drawing go to the nearest figure, loose bits of blank paper go."""
import pathlib, sys, numpy as np; from PIL import Image; from scipy import ndimage
for s in map(int, sys.argv[1:]):
    key = pathlib.Path(f'raw/pics/party-{s}-m.png')   # the sheets whose glow was too thick, put on flat magenta (prompts/party-key.txt)
    P = np.asarray(Image.open(key if key.exists() else 'raw/pics/pieces-party.png' if s == 1 else f'raw/pics/party-{s}.png').convert('RGBA')).copy(); H = P.shape[0]
    if key.exists():
        C = P[..., :3].astype(float); pink = np.minimum(C[..., 0], C[..., 2]) - C[..., 1]; back = pink > 170
        l, _ = ndimage.label(back); z = np.bincount(l.ravel()); back &= z[l] > 25   # the ground and the gaps in figures, never a violet dot
        edge = ndimage.binary_dilation(back, iterations=3) & ~back; a = np.ones(back.shape); a[back] = 0; a[edge] = np.clip(1 - pink[edge] / 200, 0, 1); a[edge & (a < .15)] = 0
        k = edge & (a > 0) & (a < 1); C[k] = np.clip((C[k] - (1 - a[k])[:, None] * np.array([255, 0, 255])) / a[k][:, None], 0, 255)
        near6 = ndimage.binary_dilation(back, iterations=7) & (np.minimum(C[..., 0], C[..., 2]) - C[..., 1] > 45); near6 |= ~back & (np.minimum(C[..., 0], C[..., 2]) - C[..., 1] > 65) & (C[..., 2] > 150); C[near6] = (236, 215, 190)   # pink left in the rim becomes paper
        P[..., :3] = C.astype('u1'); P[..., 3] = (185 + a * 40).astype('u1'); P[..., 3][back] = 0
    A = P[..., 3].astype(float)
    m, n = ndimage.label(A > 200); c = np.bincount(m.ravel()); c[0] = 0; big = np.argsort(c)[::-1][:6]; mid = {k: ndimage.center_of_mass(m == k) for k in big}
    big = sorted(big, key=lambda k: (mid[k][0] > H / 2, mid[k][1])); near = np.stack([ndimage.distance_transform_edt(m != k) for k in big]).argmin(0)
    print('sheet', s, A.shape, [int(c[k]) for k in big], 'next', int(np.sort(c)[::-1][6]))
    P[..., 3] = (np.clip((A - 185) / 40, 0, 1) * 255).astype('u1')
    for i, k in enumerate(big):
        q = P.copy(); q[near != i] = 0; l, _ = ndimage.label(q[..., 3] > 20); z = np.bincount(l.ravel()); z[0] = 0; keep = l == z.argmax()
        for j in np.flatnonzero(z > 400):   # a loose bit stays if something is drawn on it: strong colour or dark line
            b = q[l == j][:, :3].astype(int)
            if j != z.argmax() and ((b.max(1) - b.min(1) > 90) | (b.max(1) < 110)).mean() > .2: keep |= l == j
        q[~ndimage.binary_dilation(keep)] = 0; im = Image.fromarray(q); im = im.crop(im.getchannel('A').getbbox()); im.save(f'cut/party-{(s-1)*6+i+1}.webp', lossless=True, exact=True); print(' ', (s-1)*6+i+1, im.size)
