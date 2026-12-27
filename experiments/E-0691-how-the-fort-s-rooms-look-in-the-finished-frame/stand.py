"""Where the one worker stands in each painted room: Haiku reads each room over a ruler.  python3 stand.py <style-t1-l> ... -> raw/stand.json {"style|tier|building": [across %, turned left]}; what is there is kept"""
import sys, os, glob, json, re; from PIL import Image, ImageDraw, ImageFont; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../E-0674-*')[0]); import look as L, words as T
from concurrent.futures import ThreadPoolExecutor as X
Z = 1536/3720; Y0 = -400-1028/Z/2; J = H + '/raw/stand.json'; D = json.load(open(J)) if os.path.exists(J) else {}
def one(a):
    n, i = a; s, t, h = n.rsplit('-', 2); b = T.FORT[h][i]; c, r = i % 2, 1-i//2; x, y = (c*1600+80-(-420 if h == 'l' else -100))*Z, (-r*784-720-Y0)*Z
    im = Image.open(f'{H}/raw/pics/{n}.png').convert('RGB').resize((1536, 1029)).crop((int(x), int(y), int(x+595), int(y+297))).resize((1190, 594)); o = Image.new('RGB', (1190, 640), 'white'); o.paste(im, (0, 0)); d = ImageDraw.Draw(o); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
    for v in range(10, 100, 10): d.line((v*11.9, 594, v*11.9, 606), fill='black', width=3); d.text((v*11.9, 609), str(v), fill='black', font=F, anchor='ma')
    p = f'{H}/raw/shots/stand-{n}-{i}.png'; o.save(p); q = L.ask([p], 'An empty game room with a ruler under it (0 left to 100 right). One worker, about 20 wide and two thirds as tall as the room, will stand at the front on the floor. Where should their middle be, between 25 and 75, so that they stand on open floor and hide least of the room\'s main thing? Not in a fire or in water. Which side of them is the main thing: left or right? Answer only like: 62 left'); m = re.search(r'(\d+)\D+(left|right)', q)
    os.remove(p); return f'{s}|{t[1]}|{b}', [min(75, max(25, int(m[1]))), int(m[2] == 'left')] if m else None
if __name__ == '__main__':
    A = [(n, i) for n in sys.argv[1:] for i in range(6) if f"{n.rsplit('-', 2)[0]}|{n.rsplit('-', 2)[1][1]}|{T.FORT[n[-1]][i]}" not in D]
    with X(6) as x: D.update({k: v for k, v in x.map(one, A) if v})
    json.dump(D, open(J, 'w')); print(len(A), 'asked', len(D), 'known', list(D.items())[-6:])
