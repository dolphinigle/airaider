"""python3 moundcheck.py <season pic> ...   the Savanna's red termite mounds on the near slopes: still there in another season?"""
import sys, look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
o = lambda f: Image.open(f).convert('RGB').resize((3888, 1620), Image.LANCZOS); S = o('raw/earth/savanna-summer-small.png'); B = {'left': (0, 700, 1500, 1400), 'right': (2388, 700, 3888, 1400)}
Q = 'Two pictures of the same near slope in a game, in two seasons. The first has rounded red-brown earth mounds standing in the grass. Count them in each picture, and say whether those of the second are the same ones, same place and size, or missing, smaller or turned into plants. Then: any plant on that slope taller than a mound? Three short lines.'
J = [(f, k) for f in sys.argv[1:] for k in B]
with T(3) as e:
    for a, r in zip(J, e.map(lambda a: K.L.ask([S.crop(B[a[1]]), o(a[0]).crop(B[a[1]])], Q), J)): print('##', a[0].split('-')[-1], a[1], r.replace('\n', ' ')[:420])
