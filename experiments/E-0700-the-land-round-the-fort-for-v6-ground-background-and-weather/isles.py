"""python3 isles.py <mask id>   the painter's island mask (each island its own flat colour) cut into single islands: number, box and waterline in units"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
P = np.array([[0, 0, 0], [255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0], [0, 255, 255], [255, 255, 255], [255, 128, 0], [128, 0, 200], [255, 0, 255], [0, 128, 0]])
def labels(i, w=1944, h=810): a = np.asarray(Image.open(f'raw/pics/{i}.png').convert('RGB').resize((w, h), Image.NEAREST)).astype(int); return np.abs(a[:, :, None]-P).sum(3).argmin(2)
q = 2332/1944
if __name__ == '__main__':
    c = labels(sys.argv[1]); R = []
    for i in range(1, len(P)):
        l, n = N.label(N.binary_opening(c == i, iterations=1))
        for k, s in enumerate(N.find_objects(l)):
            m = l[s] == k+1; A = m.sum()
            if A > 60: R.append((A, round(s[1].start*q), round(s[0].start*q), round(s[1].stop*q), round(s[0].stop*q), i))
    print(sys.argv[1], len(R), 'pieces; coloured', f'{(c > 0).mean():.1%}'); [print(' ', r) for r in sorted(R, reverse=True)[:34]]
