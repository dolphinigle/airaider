"""How big is a person near the front and at the back of each room?  python3 depth.py <slug-T#> ... -> raw/depth/<room>.json {front:[y,size], back:[y,size]} in % of the picture height
Haiku names a free spot at each depth, then picks, among six sizes of one person standing there, the one that fits the furniture (three shuffled tries, the median). place.py sizes people by their depth from it."""
import sys, re, json, random, statistics as st, pathlib, ask, place as P
from PIL import Image, ImageDraw, ImageFont
from concurrent.futures import ThreadPoolExecutor
RAW = P.RAW; U = 'northerner-man--fae-1'; SIZES = {'front': (24, 28, 32, 37, 42, 47), 'back': (12, 16, 20, 25, 30, 36)}
SPOT = 'An empty room of a side-view game. Give two free spots of bare floor where a person could stand, as the point between the feet: "front" near the viewer (y between 82 and 88) and "back" as deep in the room as the floor goes, just before the back wall or the farthest free floor. x and y in percent of the picture width and height, from the top left. Answer with one JSON object only: {"front":{"x":..,"y":..},"back":{"x":..,"y":..}}'
PICK = 'The same game room six times, A to F, with the same grown man (cartoon proportions) standing at the same spot. Only his size changes. Compare him with the things at HIS depth in the room: a table top reaches his waist, a chair seat his knees, a door is a little taller than he is, a bookshelf or a bed fits him. In which panel is he the right size? Answer with one JSON object only: {"best":"A".."F"}'
def js(f, q): return json.loads(re.search(r'\{.*\}', ask.one(f, q)[1], re.S).group(0))
def one(j):
    r, k, sp, t = j; im = Image.open(RAW/f'pics/rooms/{r}-W.png').convert('RGB').resize((1672, 941)); x, y = sp['x'], sp['y']; fr = P.frame(U, P.IDLE); fr = fr.crop(fr.getbbox()); order = list(SIZES[k]); random.Random(f'{r}{k}{t}').shuffle(order)
    cw = 836; x0 = max(0, min(1672-cw, round(x/100*1672-cw/2))); g = Image.new('RGB', (cw*3, 941*2)); d = ImageDraw.Draw(g)
    for i, s in enumerate(order):
        c = im.copy(); h = s/100*941; f = fr.resize((round(fr.width*h/fr.height), round(h)), Image.LANCZOS); c.paste(f, (round(x/100*1672-f.width/2), round(y/100*941-f.height)), f); X, Y = i % 3*cw, i//3*941; g.paste(c.crop((x0, 0, x0+cw, 941)), (X, Y)); d.rectangle([X+8, Y+8, X+92, Y+92], fill='white'); d.text((X+30, Y+16), 'ABCDEF'[i], fill='black', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 60))
    n = f'pick/depth-{r}-{k}-{t}.jpg'; g.resize((1672, 1254)).save(RAW/n, quality=88); return r, k, order['ABCDEF'.index(js(n, PICK)['best'])]
if __name__ == '__main__':
    R = sys.argv[1:]; (RAW/'depth').mkdir(exist_ok=True)
    with ThreadPoolExecutor(4) as ex:
        sp = dict(zip(R, ex.map(lambda r: js(f'pics/rooms/{r}-W.png', SPOT), R))); got = list(ex.map(one, [(r, k, sp[r][k], t) for r in R for k in SIZES for t in range(3)]))
    for r in R:
        o = {k: [sp[r][k]['y'], st.median([s for a, b, s in got if (a, b) == (r, k)])] for k in SIZES}; (RAW/f'depth/{r}.json').write_text(json.dumps(o)); print(r, {k: (sp[r][k]['x'], *o[k], sorted(s for a, b, s in got if (a, b) == (r, k))) for k in SIZES}, flush=True)
