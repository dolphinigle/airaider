# E-0401 demo: keys each demo splash's magenta out with the mercs' keyer (v5/scripts/cut-unit-sheets.py key + clean) and crops it
# to the figure: demo/<id>.png -> demo/<id>-cut.png.   python3 demo-key.py
import glob, importlib.util, os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); V5 = os.path.join(HERE, '..', '..', 'v5')
spec = importlib.util.spec_from_file_location('old', os.path.join(V5, 'scripts', 'cut-unit-sheets.py')); old = importlib.util.module_from_spec(spec); spec.loader.exec_module(old)
for f in sorted(glob.glob(os.path.join(HERE, 'demo', '*.png'))):
    if f.endswith('-cut.png'): continue
    im = Image.open(f)  # a transparent splash (point 283) is cropped by its own alpha; an older magenta one is keyed
    sp = np.asarray(im.convert('RGBA')) if im.mode == 'RGBA' else old.clean(old.key(np.asarray(im.convert('RGB'))))
    x0, y0, x1, y1 = old.bbox(sp[..., 3]); p = 6
    Image.fromarray(sp[max(0, y0 - p):y1 + p, max(0, x0 - p):x1 + p]).save(f[:-4] + '-cut.png')
    print('keyed', os.path.basename(f), (x1 - x0, y1 - y0))
