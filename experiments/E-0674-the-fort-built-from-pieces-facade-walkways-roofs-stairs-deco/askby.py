"""Haiku on close crops of the forts by nearby.mjs: python3 askby.py   top (roofs), left and right (yard)"""
import glob, look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
J = []
for f in sorted(glob.glob('raw/near14/by-*.png')):
    im = Image.open(f).convert('RGB'); w, h = im.size; n = f[-7:-4]; win = n[1] == '1'
    J += [(n+' roofs', im.crop((w//6, 0, w*5//6, h*55//100)), 'The roofs of a fort put together from pieces'+(' in winter' if win else '')+'. One line: does every roof sit right on its walls, with no sky showing between and no wall covered wrongly | anything cut off or floating | prettiness 1-10 | the worst fault and where, or none.'), (n+' left', im.crop((0, h*38//100, w*30//100, h*86//100)), 0), (n+' right', im.crop((w*70//100, h*38//100, w, h*86//100)), 0)]
Y = 'The {s}yard beside a fort. One line: do the things stand on the ground at believable sizes, none hiding or cutting through another badly | {g} | prettiness 1-10 | the worst fault and what it is, or none.'
def one(j): n, im, q = j; q = q or Y.format(s='snowy ' if n[1] == '1' else '', g='anything outside the walls green or without snow (name it)' if n[1] == '1' else 'anything floating'); im.thumbnail((1500, 1500)); return n, L.ask([im], q)
with T(6) as x: [print(n, '::', a.replace('\n', ' ')[:400]) for n, a in x.map(one, J)]
