"""Is the axe an axe: python3 shape.py NAME|FILE ..   Haiku picks the shape out of four, five times, on an enlarged crop round head, handle and hands"""
import sys, glob, re, os, collections; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
import swing as S
Q = '''The tool in this man's hands, as drawn. Which shape is it?
A: a normal axe: the blade sits sideways at the end of the handle, so that the cutting edge runs roughly ALONGSIDE the handle's direction (parallel to it), like the letter P or L turned.
B: a spade or spear shape: the blade sits on the tip of the handle as its continuation, and the cutting edge runs ACROSS the handle's direction.
C: two heads: metal at both ends of the handle, or blades on both sides.
D: something else broken: the handle bent, doubled, missing the head.
Say in one sentence how the edge lies to the handle, then the last line: the letter.'''
def go(k):
    f = k if k.endswith('.png') else f'raw/pics/orc-man~athletics-6-{k}.png'; im = Image.open(f).convert('RGB'); s = im.crop((0, 0, int(im.width * .745), im.height)); n = os.path.basename(f)[:-4]; o = f'raw/look/shape-{n}.png'; s.save(o); B = []
    for _ in range(3):
        b = [float(x) for x in re.findall(r'\d+(?:\.\d+)?', S.ask(o, 'Give one box round the whole axe (head and handle) and both hands on it, as percent of width and height: left, top, right, bottom. Four numbers only.'))][:4]; len(b) == 4 and B.append(b)
    b = [min(x[0] for x in B) - 3, min(x[1] for x in B) - 3, max(x[2] for x in B) + 3, max(x[3] for x in B) + 3]; w, h = s.size; c = s.crop((int(max(0, b[0]) * w / 100), int(max(0, b[1]) * h / 100), int(min(100, b[2]) * w / 100), int(min(100, b[3]) * h / 100))); z = 1400 / max(c.size); c.resize((int(c.width * z), int(c.height * z)), Image.LANCZOS).save(o)
    T = [S.ask(o, Q).strip() for _ in range(5)]; return n, collections.Counter((re.findall(r'\b([ABCD])\b', t) or ['?'])[-1] for t in T), T[0][:300]
if __name__ == '__main__':
    with X(4) as ex:
        for r in ex.map(go, sys.argv[1:]): print(*r, sep='\n  ', flush=True)
