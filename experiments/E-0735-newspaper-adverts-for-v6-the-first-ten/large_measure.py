"""python3 large_measure.py [picture ...]: the drawing's numbers at the accepted mill's own size (784 x 533), beside the mill's. Run from this folder.
strong = dark line (<110 of 255), grey = fine line and tone, bare = clean paper, busy = how often light turns to dark along a row (lines per 100 px); paper is brought to white and the ink to the mill's first"""
import sys
import numpy as np
from PIL import Image
PAPER3, BOX, SIZE = '../../docs/img/concept-art/screens/paper-3-no-events-week.jpg', (437, 284, 1217, 814), (780, 530)
def grey(im):
    if im.mode == 'RGBA': im = Image.alpha_composite(Image.new('RGBA', im.size, (250, 229, 195, 255)), im)
    im = im.convert('L')
    return np.asarray(im if im.size == SIZE else im.resize(SIZE, Image.LANCZOS)).astype(float)
def norm(a): p, k = np.percentile(a, 95), np.percentile(a, 1); return np.clip((a - k) / (p - k), 0, 1) * 255
def numbers(a):
    a = norm(a); b = a < 150; turns = (b[:, 1:] & ~b[:, :-1]).sum(1).mean() / a.shape[1] * 100; v = (b[1:] & ~b[:-1]).sum(0).mean() / a.shape[0] * 100
    return dict(mean=round(a.mean()), strong=round((a < 90).mean() * 100, 1), grey=round(((a >= 90) & (a < 215)).mean() * 100, 1), bare=round((a >= 215).mean() * 100, 1), busy=round((turns + v) / 2, 1))
if __name__ == '__main__':
    print('accepted mill', numbers(grey(Image.open(PAPER3).crop(BOX))))
    for f in sys.argv[1:]: print(f.split('/')[-1], numbers(grey(Image.open(f))))
