"""colour.py ID: the ink of raw/pics/ID.png dealt out over the unit's three colours at random, as E-0663 mock/deco.py does -> raw/look/ID-{1,2,3}.webp, alpha masks"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.abspath(__file__)))
n = sys.argv[1]; a = np.asarray(Image.open(f'raw/pics/{n}.png').convert('RGB').resize((2048, 2048), Image.LANCZOS)).astype(float); s = np.clip((232 - a.min(2)) / 190, 0, 1)
L, m = nd.label(s > .25, np.ones((3, 3))); size = nd.sum(s > .25, L, range(1, m + 1)); R = np.random.RandomState(7); own = np.r_[0, R.randint(0, 3, m)]
P = np.stack([nd.gaussian_filter(R.randn(*[v // 8 for v in s.shape]), 7) for _ in range(3)]); P = np.kron((P / P.std((1, 2), keepdims=True)).argmax(0), np.ones((8, 8), int)); near = nd.distance_transform_edt(L == 0, return_distances=False, return_indices=True); L = L[near[0], near[1]]; w = np.where(np.r_[0, size][L] > 2500, P, own[L])
for c in range(3): k = Image.fromarray((s * (w == c) * 255).astype('u1')).resize((1100, 1100), Image.LANCZOS); i = Image.new('RGBA', k.size, 'black'); i.putalpha(k); i.save(f'raw/look/{n}-{c + 1}.webp', quality=60, alpha_quality=80, method=4)
print(n, 'ink %.1f%%' % (100 * s.mean()), 'grey %.1f%% of the ink' % (100 * ((a.min(2) > 60) & (a.min(2) < 200)).sum() / max(1, (a.min(2) < 200).sum())), 'edges', [int((a[r].min(2) < 128).any()) for r in (np.s_[:40], np.s_[-40:], np.s_[:, :40], np.s_[:, -40:])])
