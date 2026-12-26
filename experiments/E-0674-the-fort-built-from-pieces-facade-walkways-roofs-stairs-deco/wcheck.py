"""Wall sheets of tiers 5 and 6 beside the concept picture's own walls: python3 wcheck.py 5 wu-a wd-a"""
import sys; sys.path.insert(0, '.'); import frame6 as F, concept, look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
t = int(sys.argv[1]); c = concept.T[t]; C = Image.open(f'../../docs/img/concept-art/hold/tiers/fort-T{t}.jpg').convert('RGB')
def crops(B): q = [C.crop(b) for b in B[t]]; q = [i.resize((round(i.width*700/i.height), 700)) for i in q]; im = Image.new('RGB', (sum(i.width+16 for i in q), 700), 'white'); x = 0; [im.paste(i, (sum(j.width+16 for j in q[:n]), 0)) for n, i in enumerate(q)]; return im
def f(k):
    up = k[1] == 'u'; xs = {'wu-a': c['wear'], 'wu-b': c['things'], 'wd-a': c['bare'], 'wd-b': c['bare'][::-1], 'wd-c': c['below']}[k]
    return k, L.ask([crops(F.UPPER if up else F.CELLAR), Image.open(f'raw/pics/t{t}-{k}.png').convert('RGB')], f'Picture 1: walls {"above the ground" if up else "in the cellar"} in a fort\'s concept picture. Picture 2: six wall strips drawn for it on magenta. Wanted: "{c["wall"] if up else c["cellar"]}"; the six from left to right: {"; ".join(xs)}. Answer in a few words each: (1) are all six the same make, width and height of parts? at what height (percent from the top) do the capital end and the base begin, in each? (2) do materials and colours match picture 1? what differs? (3) is each strip\'s own thing there, right way round (flat rod level)? (4) any stag, crest, flag, pink or purple, gap or magenta inside a strip, strips touching each other? (5) how pretty, 0-10?').strip().replace('\n', ' ')
with X(5) as p:
    for k, r in p.map(f, sys.argv[2:]): print('==', t, k, r[:1200])
