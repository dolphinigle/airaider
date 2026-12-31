"""import webp_open: from then on PIL's Image.open('x.png') opens x.webp when the PNG is gone (finished sets are WebP since 29 December 2026; originals in Drive, docs/archive.md)."""
import os
from PIL import Image
_open = Image.open
def _either(f, *a, **k):
    p = str(f) if isinstance(f, (str, os.PathLike)) else ''; w = p[:-4] + '.webp'
    return _open(w if p.endswith('.png') and not os.path.exists(p) and os.path.exists(w) else f, *a, **k)
Image.open = _either
