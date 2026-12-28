"""python3 look.py   the demo's stills asked cheaply (Haiku)"""
import sys, os; R = os.path.abspath('raw/shots')+'/'; os.chdir('../E-0700-the-land-round-the-fort-for-v6-ground-background-and-weather'); sys.path.insert(0, '.'); import look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
w = 'A flag-maker page of a fantasy game. Short, name places: anything overlapping, cut off, empty, blurry, wrongly placed or hard to read? Are the pattern tiles, emblem tiles and colour dots clear and is it clear which is picked? Looks x/10, worst thing.'
b = 'A flag on a pole (right) and a tall banner hanging from a crossbar on a second pole (left), before a landscape. Short: does the flag look tied to its pole and waving like cloth, or floating off it? Does the banner hang from the crossbar? Which pattern and emblem, are both whole and clear? Any glitch (stripes, gaps, jagged edges, wrong shading)? Do the poles stand on the ground? Looks x/10.'
f = 'A small timber fort in a landscape with flags of one design. Short: how many flags, where; is each on a pole or a rod, or floating in the air? Can the emblem be recognised, what is it? Anything broken?'
J = [('wide', w), ('mid', w), ('phone', w)]+[(f'big-{i}', b) for i in range(4)]+[('fort', f)]; P = lambda n: Image.open(R+n+'.png').convert('RGB')
def one(j): i = P(j[0]); i = i.crop((0, 0, i.width, min(i.height, i.width*3))) if j[0] == 'phone' else i; return K.L.ask([i], j[1])
with T(4) as x: [print('==', j[0], r[:1000].replace('\n', ' '), '\n') for j, r in zip(J, x.map(one, J))]
