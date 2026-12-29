"""python3 describe.py [room ...] -> raw/say/<room>.txt: Haiku says what grows, what is stored and what lies under the open sky in the usual picture, so that rows.txt can name what each season changes"""
import sys, glob, pathlib; from concurrent.futures import ThreadPoolExecutor as X
H = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(H/'../../tools')); import art_vision as V; from PIL import Image
FOUR = [f'farm-t{t}' for t in '1234']+[f'pasture-t{t}' for t in '1234']+['garden-t1', 'garden-t2', 'captive-yard-t2', 'captive-yard-t3']
TWO = [f'{b}-t{t}' for b in 'gate tournament-grounds hunter-s-lodge work-yard pillory-hall watchtower discipline-yard shrine laundry port'.split() for t in '1234']+'captive-yard-t1 captive-yard-t4 atelier-t2 bathhouse-t4 colosseum-t4 mage-tower-t3 mess-hall-t4 salon-t4 tavern-t3'.split()
Q = '''A room of a fantasy fort in a side-view game. The flat magenta is the outdoors (sky and land), cut out later. We will paint the same place again in winter, some also in spring and autumn, so we must know what shows a season. Look carefully and say only what you really see, with where it stands (left, middle, right, front, back):
1. OPEN SKY: which floor, ground, walls, roofs and things have open sky straight above them, and which are under a roof or indoors? If the magenta is only seen through arches or a window, say so, and what stands or grows out there.
2. PLANTS: every tree, vine, ivy, bush, crop, flower, grass and pot plant: what kind, colour of leaves and flowers, fruit on it.
3. STORED: every heap, crate, basket or barrel with fruit, vegetables, hay, flowers or other food, and what is in it. Loose leaves or petals on the ground.
4. WATER: ponds, troughs, fountains, buckets, sea.
5. ANIMALS or people.
6. FLAT TOPS that would catch snow: wall tops, posts, barrels, crates, benches, tools, machines, heaps.
Short lines.'''
def one(r):
    o = H/f'raw/say/{r}.txt'
    if o.exists(): return
    o.parent.mkdir(exist_ok=True); s = H/f'raw/say/{r}.jpg'; Image.open(FINAL/f'{r}.png').convert('RGB').save(s, quality=92)
    o.write_text(V.read_haiku([s], Q, 'You look at pictures and report plainly what is there.')); print('ok', r, flush=True)
FINAL = pathlib.Path(glob.glob(str(H.parent/'E-0691-*/raw/final'))[0])
if __name__ == '__main__':
    with X(4) as x: list(x.map(one, sys.argv[1:] or FOUR+TWO))
