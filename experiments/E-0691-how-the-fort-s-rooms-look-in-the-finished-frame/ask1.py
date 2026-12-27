"""Haiku reads single rooms: python3 ask1.py one-smithy-t1 ...   dots on the six places, the big thing, faults"""
import sys, os, glob, re; from PIL import Image, ImageDraw, ImageFont; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, glob.glob(H + '/../E-0674-*')[0]]; import look as L, one_room as O, numpy as np
from concurrent.futures import ThreadPoolExecutor as X
FT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
def shift(a, b):   # px the frame moved, by phase correlation on the edges of the border only
    m = np.ones(a.shape, bool); m[75:790, 140:1635] = 0; f = lambda q: np.fft.fft2((np.hypot(*np.gradient(q.astype(float))))*m); A, B = f(a), f(b); c = np.fft.ifft2(A.conj()*B/np.maximum(abs(A*B), 1e-9)).real; y, x = np.unravel_index(c.argmax(), c.shape); return (int((x+400) % a.shape[1]-400), int((y+400) % a.shape[0]-400))
def one(n):
    _, s, t = n.split('-', 2)[0], *re.match(r'one-(.+)-t(\d)', n).groups(); r = next(v for (b, k), v in O.table().items() if k == int(t) and re.sub('[^a-z]+', '-', b.lower()) == s)
    raw = Image.open(f'{H}/raw/pics/{n}.png').convert('RGB'); im = raw.resize((1774, 888)); mv = shift(np.asarray(Image.open(f'{H}/raw/plan/one-t{t}.png').convert('L').resize((1774, 888))), np.asarray(im.convert('L'))); d = ImageDraw.Draw(im)
    for k, p in enumerate(r['people']+[r['deco']]): u, v = O.RX+p[0]*14.4*O.Z, min(770, O.RY+p[2]*7.2*O.Z); d.ellipse((u-17, v-17, u+17, v+17), fill='white', outline='black', width=3); d.text((u, v), str(k+1), fill='black', font=FT, anchor='mm')
    q1 = L.ask([im], 'A game room with six numbered white dots. For each dot: is it on walkable ground (floor, rug, path) or on an object, water or a wall? Answer with exactly six lines "number: ground" or "number: what it is on".')
    q2 = L.ask([raw], 'A room painted for a fantasy game. Short answers. 1 What does the eye go to first, where is it (left, middle, right), how much of the room\'s width does it take in %? 2 Any people, figures, pale ghost shapes or silhouettes? 3 Any letters or numbers? 4 Any ceiling or roof beams across the top inside the room? 5 What colour is the back wall? 6 Is there flat pure magenta, where, and is it only in windows or openings? 7 Any grey area left unpainted? 8 How high is a door, an anvil or a bucket against a person two thirds as tall as the room: do sizes look believable? 9 Do the wall and floor look finished right up to the wooden or stone frame?')
    return f'== {n} {raw.size} frame moved {mv}\n{q1}\n{q2}'
if __name__ == '__main__':
    with X(4) as x: [print(r) for r in x.map(one, sys.argv[1:])]
