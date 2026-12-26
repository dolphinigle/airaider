"""Haiku on how beams, walls, roofs and people sit (after nearby.mjs): python3 askjoin.py"""
import glob, look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
Q = 'A fort in a side-view game, cut open, put together from pieces{w}. Answer in one line, six short parts divided by |: do the ceiling beams run across IN FRONT of the walls between the rooms (yes/no) | is any beam end, brace or wall cut off abruptly or not lined up (where) | does anything hang down from the roofs into the rooms | height of the tallest person as a share of the room height | do walls, beams and roofs look like one building (1-10) | the worst fault and where{s}.'
def one(f):
    im = Image.open(f).convert('RGB'); w, h = im.size; im = im.crop((w*18//100, h*12//100, w*62//100, h*88//100)); win = f[-6] == '1'; return f[-7:-4], L.ask([im], Q.format(w=' in winter' if win else '', s=' | is there snow on anything below the ground' if win else ''))
with T(4) as x: [print(n, '::', a.replace('\n', ' ')[:700]) for n, a in x.map(one, sorted(glob.glob('raw/near14/by-*.png')))]
