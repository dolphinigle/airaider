"""A separate check of spots.py: a close-up of the EMPTY room around each person's feet point, with a small cross on it; Haiku says what is under the cross.  python3 feet.py [room ...]"""
import sys, json, spots as S; from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor
def cut(k, q):
    im, _ = S.room(k); x, y = q['x']*16.72, q['y']*9.41; d = ImageDraw.Draw(im)
    for w, c in ((9, 'white'), (4, 'red')): d.line([x-22, y, x+22, y], fill=c, width=w); d.line([x, y-22, x, y+22], fill=c, width=w)
    l, t = min(max(x-210, 0), 1672-420), min(y-150, 941-236); return im.crop((round(l), round(t), round(l)+420, round(t)+236))
def f(a):
    k, q = a; r = S.ask([cut(k, q)], 'A close-up of the floor of a game room, with a red cross on it. In at most 12 words: what is exactly under the middle of the cross? Start with FLOOR if it is open floor or a rug, or with THING and its name.'); return k, q['who'], q['x'], q['y'], r.replace('\n', ' ')[:110]
if __name__ == '__main__':
    J = [(k, q) for k in sys.argv[1:] or S.ROOMS for q in json.loads((S.RAW/f'places/spots/{k}.json').read_text())['chosen'] if not q['who'].startswith('Spare')]
    with ThreadPoolExecutor(6) as ex:
        for r in ex.map(f, J): print(*r, sep=' | ')
