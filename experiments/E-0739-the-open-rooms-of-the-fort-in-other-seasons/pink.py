"""python3 pink.py [id ..]: pixels of the key colour left at the edge of the opening (within 5 px of it), beside the same count in the accepted usual room; more than the usual one = look at the cut"""
import sys, pathlib, numpy as np; from PIL import Image; from scipy import ndimage as N
H = pathlib.Path(__file__).resolve().parent; r = lambda p: np.asarray(Image.open(p).convert('RGBA')).astype(int)
def pink(p):
    a = r(p); near = N.binary_dilation(a[..., 3] < 20, iterations=5); return int((near & (a[..., 3] > 90) & (a[..., 0]-a[..., 1] > 55) & (a[..., 2]-a[..., 1] > 55) & (abs(a[..., 0]-a[..., 2]) < 70)).sum())
if __name__ == '__main__':
  for i in sys.argv[1:] or [p.stem for p in sorted((H/'raw/cut').glob('*.webp'))]:
    if not i.startswith('port'): n, u = pink(H/f'raw/cut/{i}.webp'), pink(f"/mnt/work/airaider/assets/v6/fort/rooms/{i.rsplit('-', 1)[0]}.webp"); print(i, n, 'usual', u, '<-- look' if n > u+60 else '')
