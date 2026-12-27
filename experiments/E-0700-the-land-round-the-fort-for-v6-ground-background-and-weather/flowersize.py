"""python3 flowersize.py <picture> ...   how big are the single flower heads and the tallest plants near the front edge? units (picture = 2332 wide, a person 55, a floor 84). Heads: spots of red, blue, violet, white, yellow in the meadow. PASS: the big heads (95 of 100) under 7, and no plant over 27 by the cheap look with a ruler"""
import sys, re, numpy as np, look as K, scale as S; from PIL import Image; from scipy import ndimage as N; from concurrent.futures import ThreadPoolExecutor as T
def heads(f):
    im = Image.open(f).convert('RGB').resize((1942, 809), Image.LANCZOS); q = np.asarray(im.convert('HSV'), int); a = np.asarray(im, int); s = 2332/1942; h, v, c = q[..., 0], q[..., 2], q[..., 1]; m = ((c > 110) & (v > 120) & ((h < 12) | (h > 140))) | ((a.min(2) > 205) & (c < 45)); m[:int(560/s)] = False; m[int(775/s):] = False
    l, n = N.label(m); o = [(x[0].stop-x[0].start)*s for x in N.find_objects(l)]; o = [x for x in o if x > 1.5]; return (len(o), [round(float(x), 1) for x in np.percentile(o, [50, 95, 100])]) if o else (0, [0, 0, 0])
Q = 'A game meadow. The red bar is a grown person, the yellow bar a floor of a house; both stand on the front edge. Look only at plants with their foot within one person of the front edge. In persons (0.1, 0.3, 1 ...): the tallest single flower with its stem; the tallest grass. Answer exactly: flower=<n>; grass=<n>'
if __name__ == '__main__':
    J = [(f, x) for f in sys.argv[1:] for x in ((0, 760), (780, 1540), (1572, 2332))]
    with T(5) as e: R = list(e.map(lambda j: K.L.ask([S.crop(j[0], *j[1])], Q), J))
    for f in sys.argv[1:]: print(f.split('/')[-1], 'heads: how many, middle, big, biggest', heads(f), '; flower and grass in persons, left, middle, right:', [' '.join(re.findall(r'(?:flower|grass)\s*=\s*[^;\n]{1,12}', r)[:2]) for (g, _), r in zip(J, R) if g == f])
