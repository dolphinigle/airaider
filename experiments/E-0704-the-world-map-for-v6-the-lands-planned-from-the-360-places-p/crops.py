"""crops.py <picture>...: six crops of a painting, enlarged twice, for a blind look -> raw/look-r/<picture>-<row><col>.png"""
import sys, os
from PIL import Image
os.makedirs('raw/look-r', exist_ok=True)
for n in sys.argv[1:]:
    im = Image.open(f'raw/pics/{n}.png').convert('RGB'); W, H = im.size
    for r in range(2):
        for c in range(3): q = im.crop((max(0, c * W // 3 - 60), max(0, r * H // 2 - 60), min(W, (c + 1) * W // 3 + 60), min(H, (r + 1) * H // 2 + 60))); q.resize((q.width * 2, q.height * 2), Image.LANCZOS).save(f'raw/look-r/{n}-{r + 1}{c + 1}.png')
