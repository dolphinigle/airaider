"""python3 askland.py '<question>' <pic> ...   one question on each picture, twice, with the near middle beside it"""
import sys, look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
o = lambda f: Image.open(f).convert('RGB'); J = [f for f in sys.argv[2:] for _ in (0, 1)]
with T(4) as e:
    for f, r in zip(J, e.map(lambda f: K.L.ask([o(f), o(f).resize((2332, 972)).crop((600, 440, 1750, 800))], sys.argv[1]), J)): print(f.split('/')[-1], r[:300].replace('\n', ' '))
