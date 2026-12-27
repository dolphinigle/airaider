"""Haiku reads single rooms: python3 ask1.py solo-smithy-t1 ...   dots on the six places, the big thing, faults"""
import sys, os, glob, re; from PIL import Image, ImageDraw, ImageFont; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, glob.glob(H + '/../E-0674-*')[0]]; import look as L, one_room as O, numpy as np
from concurrent.futures import ThreadPoolExecutor as X
FT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
def one(n):
    _, s, t = n.split('-', 2)[0], *re.match(r'(?:solo|clean|plain|smiths)-(.+)-t(\d)', n).groups(); r = next(v for (b, k), v in O.table().items() if k == int(t) and re.sub('[^a-z]+', '-', b.lower()) == s)
    raw = Image.open(f'{H}/raw/pics/{n}.png').convert('RGB'); im = raw.resize((1774, 888)); d = ImageDraw.Draw(im)
    for k, p in enumerate(r['people']+[r['deco']]): u, v = O.RX+p[0]*14.4*O.Z, min(868, O.RY+p[2]*7.2*O.Z); d.ellipse((u-17, v-17, u+17, v+17), fill='white', outline='black', width=3); d.text((u, v), str(k+1), fill='black', font=FT, anchor='mm')
    q1 = L.ask([im], 'A game room with six numbered white dots. For each dot: is it on walkable ground (floor, rug, path) or on an object, water or a wall? Answer with exactly six lines "number: ground" or "number: what it is on".')
    q2 = L.ask([raw], 'A room painted for a fantasy game. Short answers. 1 What does the eye go to first, where is it (left, middle, right), how much of the room\'s width does it take in %? 2 List every other thing in the room that is big or eye-catching. Any people, figures, pale ghost shapes or silhouettes? 3 Any letters or numbers? 4 Any ceiling or roof beams across the top inside the room? 5 What colour is the back wall, and what colour are the side walls at the left and right (or are no side walls seen)? Are the walls clean, dirty, patched? 6 Is there flat pure magenta, where, and is it only in windows or openings? 7 Any grey area left unpainted? 8 How high is a door, an anvil or a bucket against a person two thirds as tall as the room: do sizes look believable? 9 Is there a frame, border, front wall, railing or walkway painted along any edge of the picture? 10 How full and rich is the room, 1 to 10?')
    return f'== {n} {raw.size}\n{q1}\n{q2}'
if __name__ == '__main__':
    with X(4) as x: [print(r) for r in x.map(one, sys.argv[1:])]
