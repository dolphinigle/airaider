"""E-0428: at quality high the transparent-background room sheets came back about 96% opaque everywhere (alpha 243-249) with the
   window sky painted, not cut. Make near-opaque pixels solid; true cut-outs (alpha under 128) stay.  python3 fixalpha.py <id>..."""
import os, sys
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
for n in sys.argv[1:]:
    p = os.path.join(H, 'raw', n + '.png'); a = np.array(Image.open(p).convert('RGBA'))
    al = a[..., 3].astype(int); before = float((al < 250).mean())
    al = np.where(al >= 128, 255, np.where(al < 40, 0, al)); a[..., 3] = al.astype(np.uint8)
    Image.fromarray(a).save(p); print(n, 'semi before', round(before, 4), 'fully transparent after', round(float((al == 0).mean()), 4))
