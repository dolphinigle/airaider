"""python3 scale.py <whole picture> ...   sizes in the meadow against the fort (units: picture = 2332 wide; a floor 84, a person 55): purple flowers by height, the path row by row above the ground's edge; then a cheap look at crops with a ruler (red = a person, yellow = a floor)"""
import os, sys, numpy as np; sys.path.insert(0, '.'); import look as K; from PIL import Image, ImageDraw; from scipy import ndimage as N; from concurrent.futures import ThreadPoolExecutor as T
def nums(f):
    im = Image.open(f).convert('RGB').resize((1942, 809), Image.LANCZOS); a = np.asarray(im, int); s = 2332/1942; m = (a[..., 0] > a[..., 1]+25) & (a[..., 2] > a[..., 1]+25) & (a[..., 2] > 110); m[:int(.4*809)] = 0; l, c = N.label(N.binary_closing(m, iterations=2)); H = sorted([round((o[0].stop-o[0].start)*s) for o in N.find_objects(l) if (o[0].stop-o[0].start)*s > 6], reverse=True)
    q = np.asarray(im.convert('HSV'), int); p = (q[..., 0] > 10) & (q[..., 0] < 36) & (q[..., 2] > 120) & (q[..., 1] > 25); p = N.uniform_filter(p.astype(float), (3, 3)) > .5; W = []
    for y in range(760, 600, -12):
        r = p[int(y/s)-1:int(y/s)+2, int(1040/s):int(1330/s)].mean(0) > .5; l, n = N.label(r); z = [((o[0].stop-o[0].start)*s, (o[0].start+o[0].stop)/2*s+1040) for o in N.find_objects(l)]; W.append((769-y, tuple(round(v) for v in max(z)) if z else None))
    print('==', os.path.basename(f), 'flowers', len(H), 'tallest', H[:8], 'median', np.median(H) if H else None); print('   path: height above the front edge, (width, middle):', W)
def crop(f, x0, x1):
    im = Image.open(f).convert('RGB').resize((2332, 972), Image.LANCZOS); d = ImageDraw.Draw(im)
    for x in range(x0+40, x1, 190): d.rectangle((x, 769-84, x+5, 769), fill=(255, 220, 0)); d.rectangle((x+9, 769-55, x+14, 769), fill=(255, 0, 0))
    return im.crop((x0, 420, x1, 800)).resize(((x1-x0)*2, 760), Image.LANCZOS)
q = 'A game meadow. Rulers stand on its front edge: the red bar is a grown person, the yellow bar a floor of a house. Short list: height of the tallest flowers, bushes, boulders, grass near the front edge, each in persons (0.3, 1, 2...). Which things are too large for a real meadow?'
if __name__ == '__main__':
    F = sys.argv[1:]; [nums(f) for f in F]; J = [(f, x) for f in F for x in ((0, 760), (780, 1540), (1572, 2332))]
    with T(4) as e: [print('--', os.path.basename(f), x, r[:800], '\n') for (f, x), r in zip(J, e.map(lambda j: K.L.ask([crop(j[0], *j[1])], q), J))]
