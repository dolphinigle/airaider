"""python3 styledist.py <accepted picture> <draft> ...   is the draft in the accepted picture's art style? Fine detail (steps between neighbouring dots, 1942 wide, far land and near slope), and a cheap look at both side by side. A draft under 70% of the detail, or under 7 in the look, is not shown (point 3357)"""
import sys; import numpy as np, look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
o = lambda f: Image.open(f).convert('RGB'); d = lambda v: round(float(np.abs(np.diff(np.asarray(v.resize((1942, round(1942*v.height/v.width)), Image.LANCZOS).convert('L')).astype(float)[80:600], axis=1)).mean()), 1)
R = o(sys.argv[1]); print('accepted', d(R)); q = 'Picture 1 is the approved ART STYLE of a game. Picture 2 is a new landscape for the same game. Ignore place, layout and the fort. How alike is the art style (line work, softness of shading, richness of leaves and grass, colour, light, clouds)? First line: style=N (0-10). Second line: the biggest difference.'
with T(5) as e:
    J = [f for f in sys.argv[2:] for _ in (0, 1)]
    for f, r in zip(J, e.map(lambda f: K.L.ask([R, o(f)], q), J)): print(f.split('/')[-1], 'detail', d(o(f)), '|', r[:260].replace('\n', ' '))
