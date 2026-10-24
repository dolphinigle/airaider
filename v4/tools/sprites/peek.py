# python3 peek.py <merc-key> <out.png>: the raw sheet on top, the three cut-out poses below
import sys
from PIL import Image
k, out = sys.argv[1], sys.argv[2]
d = sys.argv[3] if len(sys.argv) > 3 else 'sheets'
sh = Image.open(f'{d}/{k}-sheet.png').convert('RGBA'); sh.thumbnail((1200, 800))
ims = [Image.open(f'{d}/{k}-{p}.png') for p in ['idle', 'attack', 'hurt']]
H = max(i.height for i in ims); W = sum(i.width for i in ims) + 80
R = Image.new('RGBA', (W, H), (60, 52, 48, 255)); x = 0
for im in ims: R.paste(im, (x, H - im.height), im); x += im.width + 40
R.thumbnail((1200, 500))
S = Image.new('RGBA', (1200, sh.height + R.height + 10), (20, 20, 20, 255)); S.paste(sh, (0, 0)); S.paste(R, (0, sh.height + 10), R)
S.save(out)
