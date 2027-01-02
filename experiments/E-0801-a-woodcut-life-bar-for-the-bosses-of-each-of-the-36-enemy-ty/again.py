"""again.py <part of 4>: the trials anew from the cut pieces and the measures in the assets, and the page's pictures."""
import sys, json, cut; from PIL import Image; from bars import BARS
B = json.load(open('/mnt/work/airaider/assets/v6/quest-ui/boss/bars.json')); O = '/mnt/work/airaider/airaider-data/boss-bar/'
for k in list(BARS)[int(sys.argv[1])::4]:
    im = Image.open(f'raw/cut/{k}.webp').convert('RGBA'); w, h = im.size; px = lambda r: [round(v * (w, h)[i % 2]) for i, v in enumerate(r)]
    cut.trial(k, im, px(B[k]['slot']), px(B[k]['name']), B[k]['ink']); Image.open(f'raw/try/{k}.png').save(f'{O}try-{k}.webp', quality=90)
