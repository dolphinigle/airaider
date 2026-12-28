"""python3 up.py <units> <in.png> <out.png> ...pairs   a picture (and its layers alike) moved up so that the front edge of its ground lies at 769 as in every other land, else the fort floats above it; the empty foot is the last rows turned over (it lies under the deep ground)"""
import sys, numpy as np; from PIL import Image
for i, o in zip(sys.argv[2::2], sys.argv[3::2]): a = np.asarray(Image.open(i).convert('RGB')); n = round(float(sys.argv[1])*a.shape[1]/2332); Image.fromarray(np.concatenate([a[n:], a[-n:][::-1]])).save(o); print(o, 'up by', n, 'px')
