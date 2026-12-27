"""Point 2981: the injury chip says it with the broken heart and the number, no word. The plate is filled with its own bare paper, heart and number set in its middle -> raw/pics/{squad,panel}-icon.png"""
import numpy as np
from PIL import Image, ImageOps, ImageFilter, ImageDraw
T = '/home/irvan/.claude/jobs/e651984a/tmp/'
def run(n, out, k, heart, num, bare, y, cy):
    im = Image.open(f'raw/pics/{n}.png').convert('RGB'); o = im.copy(); (y0, y1) = y; h = y1 - y0
    p = o.crop((bare[0], y0, bare[1], y1)); w = p.width; x = bare[0]; i = 1; L = heart[0] - 3
    while x > L:  # bare paper mirrored leftwards over the old words
        t = ImageOps.mirror(p) if i % 2 else p; s = max(L, x - w); im.paste(t.crop((w - (x - s), 0, w, h)), (s, y0)); x -= w; i += 1
    gap = round(12 * k); tot = heart[1] - heart[0] + gap + num[1] - num[0]; c = (L + bare[1]) // 2; at = c - tot // 2
    for a, b in (heart, num):
        g = 3; q = o.crop((a - g, cy[0], b + g, cy[1])); v = np.asarray(q).astype(int); ink = (v.mean(2) < 150) | (v[..., 0] - v[..., 1] > 75)
        m = Image.fromarray((ink * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.7)); im.paste(q, (at - g, cy[0]), m); at += b - a + gap
    e = np.asarray(im.crop((L, cy[0], c - tot // 2 - 6, cy[1]))).astype(int).mean(2); print(out, 'dark pixels left of the heart', int((e < 130).sum()))
    im.save(f'raw/pics/{out}.png'); B = [round(v * k) for v in (500, 915, 1390, 1145)]; z = im.crop(B); z.resize((round(1780), round(1780 * z.height / z.width)), 3).save(T + f'icon_{out}.png')
run('squad-final', 'squad-icon', 1, (718, 762), (864, 922), (930, 1004), (934, 994), (944, 986))
run('panel-final', 'panel-icon', 1672 / 2048, (586, 622), (705, 754), (760, 819), (762, 812), (770, 806))
