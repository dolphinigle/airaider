"""How far down do the hanging front pieces reach, before and after the crop to scale?  python3 hang.py <slug-T#> ..."""
import sys, numpy as np; from PIL import Image
for r in sys.argv[1:]:
    o = []
    for s in ('', 'n'):
        a = np.asarray(Image.open(f'raw/pics/rooms/{r}{s}-WF.png').convert('RGBA').resize((836, 470)))[..., 3] > 128; t = a[:188]; c = [np.nonzero(~t[:, x])[0][0] if t[2, x] and not t[:, x].all() else (188 if t[2, x] else 0) for x in range(836)]; h = [v for v in c if v]
        o.append(f'top edge covered {len(h)/8.36:.0f}%, reaching {np.percentile(h, 90)/4.7 if h else 0:.0f}% down')
    print(r, '| as drawn:', o[0], '| cropped:', o[1])
