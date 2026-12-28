"""python3 nearhole.py <page folder> <layer prefix> <near picture id> <out.png>   the middle layer with its near land taken out: that place is flat orange (to be painted as the land behind), the sky stays magenta. python3 nearhole.py <page folder> <prefix> curve <out.png> "x:y x:y ..."   instead: only what lies below that curve (units), the rest magenta, so the painter gives it an edge of whole trees"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
O, p, nid, o = sys.argv[1:5]; W, H = 1944, 810; M = Image.open(f'{O}/sky/tg-{p}mid.webp').convert('RGBA'); M = np.asarray(M.crop((0, 0, M.width, round(M.width*972/2332))).resize((W, H), Image.LANCZOS)).astype(float); a = M[..., 3:]/255; b = M[..., :3]*a+np.array([255, 0, 255])*(1-a)
if nid == 'curve':
    q = [tuple(map(float, z.split(':'))) for z in sys.argv[5].split()]; c = np.interp(np.arange(W)*2332/W, *zip(*q)); b[np.arange(H)[:, None]*2332/W < c] = (255, 0, 255)
else:
    n = np.asarray(Image.open(f'raw/pics/{nid}.png').convert('RGB').resize((W, H), Image.LANCZOS)).astype(int); m = N.binary_fill_holes(N.binary_opening(np.minimum(n[..., 0], n[..., 2])-n[..., 1] < 90, iterations=2)); m = N.binary_dilation(m, iterations=5) & (M[..., 3] > 20); b[m] = (255, 120, 0)
Image.fromarray(b.clip(0, 255).astype('uint8')).save(o)
