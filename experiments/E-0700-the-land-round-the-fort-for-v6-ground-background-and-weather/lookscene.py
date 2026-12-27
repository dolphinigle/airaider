"""python3 lookscene.py   the moving scene's stills looked at cheaply: whole, and the Gate from three places of the camera"""
import sys; sys.path.insert(0, '.'); import look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
D = 'raw/shots/lg/'; P = lambda f: Image.open(D+f+'.png').convert('RGB')
def gate(f, cam, z): i = P(f); u = i.width/1672; gx, gy = 836+(836-836-cam)*z, 700+(668-700)*z; w, h = 130*z, 75*z; return i.crop(tuple(int(v*u) for v in (gx-w, gy-h, gx+w, gy+h))).resize((1040, 600), Image.LANCZOS)
q = 'A game scene made of four moving layers: a flat grass ledge in front, a valley below and behind it, a far shore with forest behind a lake, mountains. Very short, name places: any gap, hole, hard straight seam, repeated band, doubled shore, pink rim, floating tree? Does the ledge look flat with the valley lying lower and far away? Pretty x/10. Worst thing.'
g = 'Through the open gate of a game fort. Very short: 1 flat ledge outside level with the floor, how much of the opening height? 2 behind it a valley lower and far away? 3 path level on the ledge, then thin far away? 4 anything broken? 5 far view x/10.'
J = [(n, P(n), q) for n in ('none_clear', 'tall_clear', 'tall_clear_320', 'tall_clear_-320', 'none_clear_0_2.2', 'tall_rain', 'tall_fog', 'tall_clear_0_1_1')]+[('GATE', gate('tall_clear_0_2.6', 0, 2.6), g), ('GATE cam 200', gate('tall_clear_200_2.6', 200, 2.6), g)]
with T(4) as x: [print('==', n, r[:620].replace('\n', ' '), '\n') for (n, _, _), r in zip(J, x.map(lambda j: K.L.ask([j[1]], j[2]), J))]
