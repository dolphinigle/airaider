"""python3 groves.py <whole with an open front.png> <out.png>   the accepted Taiga's own front (trees, bushes, stones at the right size) set in at the left and the right as size guides, the ground stepping down to an open middle; the painter then turns each into the country's own plants (round 41)"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
S = '/mnt/work/airaider/airaider-splash/pages/fort-land/sky/tg-PLfront.webp'
b = Image.open(sys.argv[1]).convert('RGB'); w, h = b.size; f = Image.open(S).convert('RGBA'); f = f.resize((w, round(f.height*w/f.width)), Image.LANCZOS); F = np.zeros((h, w, 4)); a = np.asarray(f, float)[:h]; F[:len(a)] = a
import os; k = w/2332; X, Y = np.meshgrid(np.arange(w)/k, np.arange(h)/k); L, R = [int(v) for v in os.environ.get("REACH", "470 1830").split()]      # units: the groves reach in to here, then only a slope of ground, down to the strip
d = np.maximum(X-L, 0)*(X < 1166)+np.maximum(R-X, 0)*(X >= 1166); line = 560+d*.5; wob = 7*np.sin(X/23)+5*np.sin(X/9)
m = np.where(d <= 0, 1., (Y > line+wob)*(d < 330)); m *= Y < 762; m = N.gaussian_filter(m, 1.2)*F[..., 3]/255; B = np.asarray(b, float); out = B*(1-m[..., None])+F[..., :3]*m[..., None]
Image.fromarray(out.clip(0, 255).astype('uint8')).save(sys.argv[2]); print(sys.argv[2], 'covered', round(m.mean()*100), '%')
