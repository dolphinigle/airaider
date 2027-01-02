"""cut_plate.py id ...: a title's plate off its flat green, magenta or blue (raw pictures: E-0791 raw/pics/plate-<id>.png) into airaider-data/quest-plates, 1500 wide; prints its size."""
import os, sys, glob; from PIL import Image
root = '/mnt/work/airaider/4/experiments/'; raw = glob.glob(root + 'E-0791*')[0]
exec(open(glob.glob(root + 'E-0685*/cut_board.py')[0]).read().split("\nQ = 'quest-board-piece/'")[0])
os.chdir(raw)
for k in sys.argv[1:]:
    f = f'raw/pics/plate-{k}.png'; im = Image.open(f).convert('RGB'); r, g, b = im.getpixel((6, 6)); blue = b > 180 and r < 90 and g < 90
    if blue:  # the cutter knows green: blue and green change places, and back
        R, G, B = im.split(); Image.merge('RGB', (R, B, G)).save('raw/pics/plate-tmp.png'); im = cut('plate-tmp'); R, G, B, A = im.split(); im = Image.merge('RGBA', (R, B, G, A)); os.remove('raw/pics/plate-tmp.png')
    else: im = cut('plate-' + k)
    im.thumbnail((1500, 1500), Image.LANCZOS); im.save(f'{D}quest-plates/plate-{k}.webp', quality=95, exact=True, alpha_quality=100); print(k, im.size, 'blue' if blue else '')
