"""python3 check.py [id ...] -> raw/check/<id>.txt: Haiku sees the usual picture and the new one (both over a land) and names what is wrong; prints the ones with a fault"""
import sys, pathlib; from concurrent.futures import ThreadPoolExecutor as X
H = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(H/'../../tools')); import art_vision as V, make; from PIL import Image
ROW = {f'{r}-{s}': c for r, s, c in make.ROWS}
def usual(room):   # the accepted room over the summer land, as cut.py lays the new one
    o = H/f'raw/look/{room}-summer.webp'
    if not o.exists():
        c = Image.open(f'/mnt/work/airaider/assets/v6/fort/rooms/{room}.webp').convert('RGBA'); L = Image.new('RGBA', (1774, 887), (188, 214, 232, 255)); g = Image.open('/mnt/work/airaider/assets/v6/land/plains/summer-ground.webp').convert('RGBA'); k = 1774/g.width; g = g.resize((1774, round(g.height*k)))
        L.alpha_composite(g, (0, 0)) if g.height >= 887 else L.alpha_composite(g, (0, 887-g.height)); L.alpha_composite(c); L.convert('RGB').save(o, quality=92)
    return o
def one(i):
    room, season = i.rsplit('-', 1); o = H/f'raw/check/{i}.txt'; o.parent.mkdir(exist_ok=True)
    q = f'''Picture 1 is a room of a game's fort in summer. Picture 2 is the same room painted again in {season}. The painter was told: "{ROW[i]}"
The land and sky behind the room are not part of it and may be ignored. Compare the two closely, left to right.
1. FAULTS a player would notice in picture 2: something from summer that is wrong in {season} (green leaves, flowers, ripe fruit), a large thing missing, added, moved or changed, a body or an animal with a wrong shape, snow under a roof or on a fire, pink or magenta patches or specks, torn or ragged edges against the sky, letters. Say where each is. Write "none" if there are none.
2. SMALL things different from the told words, one line.
3. Are any people children or young-looking? yes / no / no people.
Last line exactly: VERDICT good, or VERDICT fault.'''
    o.write_text(V.read_haiku([usual(room), H/f'raw/look/{i}.webp'], q, 'You compare two game pictures and report plainly only what you see.')); return i, o.read_text()
if __name__ == '__main__':
    with X(4) as x:
        for i, t in x.map(one, sys.argv[1:]): print('==', i, '\n'+t if 'VERDICT fault' in t else 'good')
