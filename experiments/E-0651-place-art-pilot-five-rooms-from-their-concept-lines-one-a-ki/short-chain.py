"""The short prompt's room, cropped to scale and handed to the finishing call: raw/pics/rooms/<r>short-W.png -> cropped/<r>s-W.png; prompts for <r>s-{W,WF,WB}.  python3 short-chain.py <slug-T#> ..."""
import sys, shutil, norm; from PIL import Image
from concurrent.futures import ProcessPoolExecutor
def one(r):
    m, k, x0, y0 = norm.find(r+'short')
    if m < .3: k, x0, y0 = 1, 0, 0   # not found (the Prison's bars): used as drawn
    x0, y0 = min(max(0, x0), 100-100*k), min(max(0, y0), 100-100*k); w = Image.open(f'raw/pics/rooms/{r}short-W.png').convert('RGB'); W, H = w.size
    w.resize((1672, 941), Image.LANCZOS, (x0*W/100, y0*H/100, (x0+100*k)*W/100, (y0+100*k)*H/100)).save(f'raw/pics/rooms/cropped/{r}s-W.png'); return f'{r}: people at {k:.0%}, match {m:.2f}, kept x {x0:.0f}-{x0+100*k:.0f} y {y0:.0f}-{y0+100*k:.0f}'
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex: print(*ex.map(one, sys.argv[1:]), sep='\n')
    import room
    for r in sys.argv[1:]:
        b = {'garden': 'Garden', 'kitchen': 'Kitchen', 'library': 'Library', 'laundry': 'Laundry', 'apothecary': 'Apothecary', 'prison': 'Prison'}[r[:-3]]
        for l, x in room.free(b, int(r[-1])).items(): open(f'prompts/rooms/{r}s-{l}.txt', 'w').write(x)
