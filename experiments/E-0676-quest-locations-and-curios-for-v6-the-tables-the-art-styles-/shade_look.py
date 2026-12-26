"""E-0676: do the shadows lie right, and is every figure whole? Haiku looks at the scenes' right part. shade_look.py <curio id> .."""
import sys
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from look import ask
Q = 'A scene of a 2D game, enlarged. Look only at the thing or figure that is not one of the heroes, at the right, and at the dark shadow on the ground under it. 1) Does the shadow lie where it touches the ground, or is it beside it, too far in front, too far behind, too small or too wide? 2) Does it look as if it stood on the ground, or does it float? 3) If it is a person or an animal: drawn naturally, or leaning, skewed, stretched? One short line each. Last line: OK, or FIX and what.'
def go(j):
    k, z = j; i = Image.open(f'raw/play/final/{k}-{z}.jpg'); w, h = i.size; f = f'raw/play/final/shade-{k}-{z}.jpg'; i.crop((int(w * .38), int(h * .2), w, h)).save(f, quality=92); a = ask(Q, f).strip().splitlines(); return f'{k}-{z}: {a[0][:200]} | {a[-1][:200]}'
with ThreadPoolExecutor(8) as ex: print(*ex.map(go, [(k, z) for k in sys.argv[1:] for z in 'ab']), sep='\n')
