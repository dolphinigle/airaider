# E-0607 (copied from E-0606): keep the original's pixels except where an edit changed them (E-0605 merge-tiered.py's method).
# Usage: python3 merge.py ORIG.png EDIT.png OUT.png [threshold]   env GROW=n widens the mask by n px (default 9) so faint leftovers
# of a moved object (a boot ghost) come from the edit too
import sys
import numpy as np
from PIL import Image, ImageFilter
a = Image.open(sys.argv[1]).convert('RGB'); b = Image.open(sys.argv[2]).convert('RGB').resize(a.size)
T = int(sys.argv[4]) if len(sys.argv) > 4 else 38
A = np.asarray(a).astype(np.int16); B = np.asarray(b).astype(np.int16)
d = np.asarray(Image.fromarray(np.abs(A - B).max(axis=2).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)))
m = Image.fromarray(((d > T) * 255).astype(np.uint8))
import os
g = int(os.environ.get('GROW', 9)) | 1
m = m.filter(ImageFilter.MaxFilter(g)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(3))
M = np.asarray(m).astype(np.float32)[..., None] / 255
Image.fromarray((A * (1 - M) + B * M).round().clip(0, 255).astype(np.uint8)).save(sys.argv[3])
print('mask %.0f%% of the frame' % (M.mean() * 100))
