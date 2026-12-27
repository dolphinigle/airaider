"""Haiku reads drawn rooms against their rows, and their demos: python3 askrow.py "Shrine 3" "Garden 4 below" ..."""
import sys, re, glob; import from_row as F, one_room as O; sys.path.insert(0, glob.glob('../E-0674-*')[0]); import look as L; from PIL import Image, ImageDraw, ImageFont; from concurrent.futures import ThreadPoolExecutor as X
FT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
def one(a):
    b, t, u = re.match(r'(.+) (\d)( below)?$', a).groups(); r = F.row(b, int(t), bool(u)); s = F.slug(b, t, bool(u)); raw = Image.open(f'raw/pics/solo-{s}.png').convert('RGB'); im = raw.resize((1774, 887)); d = ImageDraw.Draw(im)
    for k, p in enumerate(r['people']+[r['deco']]): x, y = O.RX+p[0]*14.4*O.Z, min(868, O.RY+p[2]*7.2*O.Z); d.ellipse((x-17, y-17, x+17, y+17), fill='white', outline='black', width=3); d.text((x, y), str(k+1), fill='black', font=FT, anchor='mm')
    n = len(r['people'])+1
    return f'== {s} {raw.size}\n'+L.ask([im], f'A game room with {n} numbered white dots. Each dot marks where feet will stand. Which dots are NOT on open ground (floor, rug, deck, path)? Name what they are on. One line.')+'\n'+L.ask([raw], f'A room painted for a fantasy game. It should show: {r["space"]}. {r["say"]} Short numbered answers. 1 What does the eye go to first, how wide and tall in % of the picture? 2 Is each asked thing there? What is missing or wrong? 3 Any people, animals, bust, pale figures, letters, doors, ceiling or beams, side walls running away from us? 4 Flat magenta: where, and is anything else painted outdoors (sky, hills, trees)? 5 Do sizes look believable for a person 60% as tall as the picture? 6 How beautiful and rich, 1 to 10? 7 Anything odd?')
if __name__ == '__main__':
    with X(5) as x: [print(q) for q in x.map(one, sys.argv[1:])]
