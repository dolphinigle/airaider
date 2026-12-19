"""Compare idle masks on the same bottom-centred anchors used in the preview."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageSequence

def mask(folder, frame):
    alpha = np.asarray(Image.open(folder / f'{frame}.png').getchannel('A'))
    y, x = np.where(alpha > 80)
    return set(zip(x-alpha.shape[1]//2, y-alpha.shape[0]))

for root in [next(Path('..').glob('E-0578-*/raw/cuts')), Path('raw/cuts')]:
    print(root)
    for i in range(1,7):
        a, b = [mask(root / str(i), j) for j in (1, 2)]
        print(i, round(100*len(a & b)/len(a | b),1))
for file in sorted(Path('raw/review').glob('*.gif')):
    im = Image.open(file)
    assert file.stat().st_size < 10*1024*1024 and im.n_frames >= 10
    print(file, im.size, im.n_frames, sum(f.info.get('duration',0) for f in ImageSequence.Iterator(im)))
