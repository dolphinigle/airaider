"""What a cut took out of the figures, against the drawing: python3 -B lost.py names.. -> for the old cut (raw/cut) and the new one (raw/cut2): pixels well inside the drawn figure (3 or more from any magenta) that came out see-through, and magenta left standing"""
import sys, os, json, numpy as np; from PIL import Image; from scipy import ndimage as nd; from cutter import PEOPLE, RAW, mk
def one(u):
    im = np.asarray(Image.open(PEOPLE[u.replace('--', '/', 1)]['sheet']).convert('RGB')); f = im.astype(int); H, W = f.shape[:2]; mag = np.abs(f - (255, 0, 255)).sum(2) < 190; cy = nd.binary_dilation(mk.cyan_of(im), iterations=5); hue = (f[..., 0] - f[..., 1] > 60) & (f[..., 2] - f[..., 1] > 60) & (np.minimum(f[..., 0], f[..., 2]) > 150) & (np.abs(f[..., 0] - f[..., 2]) < 70); core = (nd.distance_transform_edt(~(mag | cy)) >= 3) & ~hue; o = [u]
    for d in ('cut', 'cut2'):
        if not os.path.exists(f'{RAW}/{d}/{u}.json'): o += [None, None]; continue
        m = json.load(open(f'{RAW}/{d}/{u}.json')); S = np.asarray(Image.open(f'{RAW}/{d}/{u}.png').convert('RGBA')); A = np.zeros((H, W), np.uint8); left = 0
        for n, x in m['frames'].items():
            b = x['box']; at = x.get('at', b[:2]); q = S[b[1]:b[3], b[0]:b[2]]; h, w = q.shape[:2]; s = np.s_[at[1]:at[1] + h, at[0]:at[0] + w]; A[s] = np.maximum(A[s], q[..., 3][:H - at[1], :W - at[0]]); c = q.astype(int); left += int(((c[..., 3] > 128) & (np.abs(c[..., :3] - (255, 0, 255)).sum(2) < 150)).sum())
        o += [int((core & (A < 128)).sum()), left]
    return o
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    print('unit | old: lost, magenta left | new: lost, magenta left')
    with ProcessPoolExecutor(3) as X: [print(*r) for r in X.map(one, sys.argv[1:])]
