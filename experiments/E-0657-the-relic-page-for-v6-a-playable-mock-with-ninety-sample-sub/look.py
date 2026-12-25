# look.py <round, e.g. c4> <refs, e.g. r4>: every try beside the mock, enlarged, for the comparing agent
import sys, glob
from PIL import Image
c, r = sys.argv[1:3]
B = dict(relics=(0,.08,.31,1), card=(.305,.08,.575,1), sel=(.57,.08,1,.15), people1=(.57,.14,1,.42), people2=(.57,.40,1,.68), people3=(.57,.66,1,.94), bar=(0,0,1,.085), stars=(.31,.55,.58,.76))
for f in sorted(glob.glob(f'raw/pics/{c}-*.png')):
    n = f.split('/')[-1][len(c) + 1:-4]; m = Image.open(f'raw/refs/{r}/{n.split("-")[0]}.png').convert('RGB'); p = Image.open(f).convert('RGB')
    for k, (x0, y0, x1, y1) in B.items():
        q = [i.crop((int(x0*i.width), int(y0*i.height), int(x1*i.width), int(y1*i.height))) for i in (m, p)]
        if k in ('relics', 'card'): q = [i.resize((int(i.width*1500/i.height), 1500)) for i in q]; o = Image.new('RGB', (sum(i.width for i in q) + 10, 1500)); o.paste(q[0], (0, 0)); o.paste(q[1], (q[0].width + 10, 0))
        else: w = 1500; q = [i.resize((w, int(i.height*w/i.width)), 3) for i in q]; o = Image.new('RGB', (w, q[0].height + q[1].height + 10)); o.paste(q[0], (0, 0)); o.paste(q[1], (0, q[0].height + 10))
        o.save(f'raw/look/{c}/{n}-{k}.png')
