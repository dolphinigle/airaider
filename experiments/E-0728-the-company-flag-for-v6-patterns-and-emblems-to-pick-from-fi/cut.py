"""python3 cut.py <sheet> <name> x6   a sheet of six emblems on magenta (prompts/emblems-*.txt) cut into single ones, grey, see-through round them, 420 high or wide: raw/emblems/<name>.webp. MODE=ink: one ink on white, the white becomes see-through; MODE=colour: keeps its colours"""
import sys, os, numpy as np; from PIL import Image; from scipy import ndimage as N
MODE = os.environ.get('MODE'); f, names = sys.argv[1], sys.argv[2:]; a = np.asarray(Image.open(f'raw/pics/{f}.png').convert('RGB')).astype(float); H, W = a.shape[:2]; os.makedirs('raw/emblems', exist_ok=True)
key = np.clip((np.minimum(a[..., 0], a[..., 2])-a[..., 1]-20)/200, 0, 1); al = 1-key; al[al < .06] = 0; rgb = np.where(al[..., None] > .02, (a-key[..., None]*np.array([255, 0, 255]))/np.maximum(al[..., None], .02), 0); g = np.clip(rgb, 0, 255).mean(-1)
if MODE == 'ink': al = np.clip((215-g)/150, 0, 1); al[al < .05] = 0; g = g*0
sat = (rgb.max(-1)-rgb.min(-1))[al > .95]; print('colour left', round(float(np.percentile(sat, 99)), 1))
lab, n = N.label(N.binary_dilation(al > .3, iterations=6)); own = np.zeros(n+1, int)
for k in range(1, n+1): y, x = N.center_of_mass(lab == k); own[k] = 1+int(y*2/H)*3+int(x*3/W)
who = own[lab]
for i, nm in enumerate(names, 1):
    m = (who == i)*al; im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), m*255]).astype('uint8'), 'RGBA') if MODE == 'colour' else Image.fromarray(np.dstack([g, m*255]).astype('uint8'), 'LA'); im = im.crop(Image.fromarray(((m > .1)*255).astype('uint8')).getbbox()); s = im.size; im.thumbnail((420, 420), Image.LANCZOS); im.convert('RGBA').save(f'raw/emblems/{nm}.webp', quality=92, method=6)
    b = m > .95; print(nm, s, 'light share', round(float((g[b] > 170).mean()), 2), 'dark', round(float((g[b] < 70).mean()), 2))
