"""The page's pictures of a finished room, once compressed: 3a whole, 3b front on checks, 3c background, 3d with our sprites.  python3 samples.py <suffix> <slug-T#> ..."""
import sys, numpy as np; from PIL import Image
suf, S = sys.argv[1], (1500, 844)
y, x = np.mgrid[:S[1], :S[0]]; c = np.where(((x//24+y//24) % 2)[..., None], 236, 208).astype('uint8'); checks = Image.fromarray(np.repeat(c, 3, 2)).convert('RGBA')
for r in sys.argv[2:]:
    p = f'raw/pics/rooms/{r}{suf}-'; g = lambda f, m='RGB': Image.open(f).convert(m).resize(S, Image.LANCZOS)
    for k, im in (('a', g(p+'W.png')), ('b', Image.alpha_composite(checks, g(p+'WF.png', 'RGBA')).convert('RGB')), ('c', g(p+'WB.png')), ('d', g(f'raw/shown/rooms/{r}{suf}-X.jpg'))): im.save(f'samples/rooms/{r}-3{k}.jpg', quality=88)
