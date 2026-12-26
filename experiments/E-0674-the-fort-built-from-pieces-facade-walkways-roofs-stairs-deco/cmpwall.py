"""How alike the walls of a sheet are, from plain posts and fill: python3 cmpwall.py <sheet> ...; and Haiku's look"""
import sys, look as L, numpy as np; from PIL import Image
for s in sys.argv[1:]:
    a = np.asarray(Image.open(f'raw/pics/{s}.png').convert('RGB').resize((1672, 941))).astype(float); b = np.asarray(Image.open(f'raw/plan/{s}.png').convert('RGB')).astype(float)
    print(s, 'off the plan, lower third (0-255):', [int(np.abs(a[660:920, 26+n*276+8:26+n*276+232]-b[660:920, 26+n*276+8:26+n*276+232]).mean()) for n in range(6)], 'brightness', [int((a[660:920, 26+n*276+62:26+n*276+178]@[.299, .587, .114]).mean()) for n in range(6)])
    print(L.ask([Image.open(f'raw/pics/{s}.png').convert('RGB')], 'Six narrow strips of one wall on magenta, side by side. 1) Is the wall itself (its material, posts, colours) the same in all six? 2) What is on each, left to right, in a few words, and how pretty, 1-10? 3) Anything cut off, melted, sticking out past the strip, or wrong? Short.'))
