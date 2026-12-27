"""seam.py cut|text|merge: the joins of raw/pics/joined.png painted over (round 14). cut: nine overlapping parts of 1672 x 941 at full size -> raw/pics/seam-<n>.png and, with the joins drawn as red lines, raw/plan/seam-<n>.png; the text prompts/seam-<n>e.txt. After draw.sh seam-<n>e: merge takes from each edit only a band along the joins -> raw/pics/world-1.png."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
W, H, PW, PH = 4000, 2250, 1672, 941; AT = [(x, y) for y in (0, 654, 1309) for x in (0, 1164, 2328)]
p = np.array(Image.open('raw/plan/pieces.png')); e = nd.maximum_filter(p, 3) != nd.minimum_filter(p, 3); e = np.array(Image.fromarray((e * 255).astype('uint8')).resize((W, H), Image.BILINEAR)) > 100; dist = nd.distance_transform_edt(~e)
if sys.argv[1] == 'cut':
    im = Image.open('raw/pics/joined.png')
    for n, (x, y) in enumerate(AT, 1):
        c = im.crop((x, y, x + PW, y + PH)); c.save(f'raw/pics/seam-{n}.png'); a = np.array(c); a[dist[y:y + PH, x:x + PW] < 3] = (255, 0, 0); Image.fromarray(a).save(f'raw/plan/seam-{n}.png')
        open(f'prompts/seam-{n}e.txt', 'w').write("""EDIT THE FIRST PICTURE
It is one part of a fantasy game's world map, 1672 x 941 pixels. The map was put together from separately painted pieces, and the joins still show: rivers and coasts that break off or run double, mountains and trees cut in half, a sudden change of ground or colour. Make it one continuous painting.

SECOND PICTURE: WHERE THE JOINS ARE
The same part with a red line drawn along every join. It is only a guide: no red line in the result.

WHAT TO REPAINT
Only a narrow strip along the red lines, about 50 pixels to each side. There:
- a river flows on in one unbroken course with one width; a coast is one unbroken shore; a mountain range runs on as one joined range with whole peaks;
- half trees, half rocks and half houses become whole ones or plain ground;
- one kind of ground passes into the next as real country does: scattered trees, bushes and grass of both sides mixed, uneven, no straight edge;
- the sea has one colour and one kind of waves.

KEEP EVERYTHING ELSE EXACTLY AS IT IS
Every castle, city, creature, landmark, tree, river and coast away from the joins stays in the same place, at the same size, in the same drawing. New parts have the same drawing as the rest: bold dark outlines, clean colouring, hard-edged shadows, short chunky shapes, seen from the same height. Same framing, no zoom. No new buildings or landmarks.

No words, letters, numbers, labels, lines, frame.
""")
else:
    J = np.array(Image.open('raw/pics/joined.png').convert('RGB'), dtype='float32'); num = np.zeros_like(J); den = np.zeros((H, W), 'float32'); B = 46
    import os
    for n, (x, y) in enumerate(AT, 1):
        if not os.path.exists(f'raw/pics/seam-{n}e.png'): print(n, 'no edit yet'); num[y:y + PH, x:x + PW] += J[y:y + PH, x:x + PW] * 1e-3; den[y:y + PH, x:x + PW] += 1e-3; continue
        a = J[y:y + PH, x:x + PW]; b = np.array(Image.open(f'raw/pics/seam-{n}e.png').convert('RGB').resize((PW, PH)), dtype='float32'); d = dist[y:y + PH, x:x + PW]
        # only a band: at most 60 px from the join, its edge where the two pictures are most alike
        dif = nd.gaussian_filter(np.abs(a - b).mean(2), 1.5); mk = np.where(d < 16, 2, np.where(d > 60, 1, 0)).astype('int32'); m = nd.watershed_ift((255 - np.clip(dif * 3, 0, 255)).astype('uint8'), mk) == 2; m = nd.gaussian_filter(nd.binary_opening(m, iterations=2).astype('float32'), 2.5)
        gy, gx = np.mgrid[0:PH, 0:PW]; q = np.full((PH, PW), 9e9)
        for on, dd in ((x > 0, gx), (y > 0, gy), (x + PW < W, PW - 1 - gx), (y + PH < H, PH - 1 - gy)): q = np.minimum(q, dd) if on else q
        c = np.clip((q - 20) / 120, 0, 1) + 1e-6; num[y:y + PH, x:x + PW] += (a * (1 - m[..., None]) + b * m[..., None]) * c[..., None]; den[y:y + PH, x:x + PW] += c; print(n, 'repainted', round(float(m.mean() * 100), 1), '%; the edit away from the joins differs by', round(float(np.abs(a - b)[d > 120].mean()), 1), 'on the band edge', round(float(dif[(m > .2) & (m < .8)].mean()), 1), 'in the band', round(float(dif[d < 60].mean()), 1))
        # registration: is the edit moved?
        ga, gb = [np.fft.fft2(v.mean(2) - v.mean()) for v in (a, b)]; cc = np.fft.ifft2(ga * np.conj(gb) / (np.abs(ga * gb) + 1e-6)).real; j = np.unravel_index(cc.argmax(), cc.shape); print('   moved by', j[1] - PW * (j[1] > PW // 2), j[0] - PH * (j[0] > PH // 2))
    Image.fromarray((num / den[..., None]).clip(0, 255).round().astype('uint8')).save('raw/pics/world-1.png')
