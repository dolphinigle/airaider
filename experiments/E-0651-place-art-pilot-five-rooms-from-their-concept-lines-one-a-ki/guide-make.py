"""The size guide sent with every room's first call: three of our own sprites at the game's size and places (guide.py PEOPLE) -> raw/ref/people.png"""
import place as P, guide as G
from PIL import Image
g = Image.new('RGBA', (1672, 941), (206, 206, 204, 255))
for (_, x, y, s), u in sorted(zip(G.PEOPLE, ('catkin-woman--alchemy-1', 'northerner-man--fae-1', 'easterner-man--mining-4')), key=lambda t: t[0][2]):
    f = P.frame(u, 0); f = f.crop(f.getbbox()); h = s*9.41; f = f.resize((round(f.width*h/f.height), round(h)), Image.LANCZOS); g.alpha_composite(f, (round(x*16.72-f.width/2), round(y*9.41-f.height)))
g.convert('RGB').save('raw/ref/people.png')
