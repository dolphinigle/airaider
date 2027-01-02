"""E-0685: cut_footprints.py: the two boot prints (prompts/footprints.txt) as one dark colour whose strength is the drawing's darkness, into assets v6/quest-ui as foot-far and foot-near."""
import json, numpy as np; from PIL import Image
OUT = '/mnt/work/airaider/assets/v6/quest-ui/'; g = np.asarray(Image.open('raw/pics/footprints.png').convert('L')).astype(float)
a = np.clip((246 - g) / (246 - g.min()), 0, 1); rows = json.load(open(OUT + 'pieces.json'))
for name, (l, r, t, b) in {'foot-far': (64, 947, 223, 495), 'foot-near': (1234, 2109, 226, 521)}.items():
    p = a[t:b, l:r]; im = np.zeros((*p.shape, 4)); im[..., :3] = (38, 34, 44); im[..., 3] = p * 255
    im = Image.fromarray(im.astype('u1')); im.thumbnail((240, 240), Image.LANCZOS); im.save(OUT + name + '.webp', quality=95, exact=True, alpha_quality=100); rows[name] = {'size': list(im.size), 'drawn': 60}; print(name, im.size)
open(OUT + 'pieces.json', 'w').write(json.dumps(rows, indent=1))
