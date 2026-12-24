"""The size reference for a redraw: the room as it is, with three standing sprites at the game's size behind its front pieces.  python3 guide-make.py <slug-T#> ... -> raw/ref/size/<slug-T#>.png"""
import sys, pathlib, land, guide as G
from PIL import Image
pathlib.Path('raw/ref/size').mkdir(exist_ok=True)
def one(r):
    im = G.stand(r, land.behind(r+'n-WB', 'plains', 2, 1, None, 700).resize((1672, 941), Image.LANCZOS)); im.alpha_composite(Image.open(f'raw/pics/rooms/{r}n-WF.png').convert('RGBA')); im.convert('RGB').save(f'raw/ref/size/{r}.png'); return r
from concurrent.futures import ProcessPoolExecutor
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex: print(*ex.map(one, sys.argv[1:]))
