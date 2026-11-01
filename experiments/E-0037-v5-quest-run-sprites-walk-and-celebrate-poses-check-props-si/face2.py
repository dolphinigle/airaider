# E-0037 run 5: Live A Hero-style icon crops from a D-0319 splash: a tight square on the face (ears may clip), a little shoulder, keyed, on a colored ground. Boxes by eye.
import numpy as np, sys
from PIL import Image
src = open('cut.py').read().split('kind, src, pre')[0]; exec(src)
BOX = {'wolf': (215, 25, 495, 305), 'lion': (215, 70, 455, 310), 'archer': (125, 75, 355, 305), 'boar': (265, 105, 545, 385)}
m = Image.new('RGB', (4 * 170, 170), (40, 40, 48))
for i, (n, b) in enumerate(BOX.items()):
    a = np.asarray(Image.open(f'raw/d319-{n}.png').convert('RGB')).astype(np.int32)
    im = Image.fromarray(key(a)).crop(b).resize((160, 160), Image.LANCZOS); im.save(f'raw/c2/d319-{n}-icon.png')
    bg = Image.new('RGBA', im.size, (225, 205, 160, 255)); bg.alpha_composite(im); m.paste(bg.convert('RGB'), (i * 170, 5))
m.save('raw/view-icons.jpg')
