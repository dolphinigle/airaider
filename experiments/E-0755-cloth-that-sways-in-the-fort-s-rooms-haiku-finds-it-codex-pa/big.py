"""Which quest rooms are ABOUT one great flag or sail (D-1103 point 3917)? python3 -B big.py ROOM.. : Haiku looks at the picture"""
import os, sys, json, re; os.environ['SET'] = 'quest'; A = sys.argv[1:]; sys.argv = sys.argv[:1]; import rooms; sys.path.insert(0, '/mnt/work/airaider/4/tools'); from art_vision import read_haiku; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
Q = """A place in a fantasy game. Look for flags, banners, sails or great cloths that hang free and would wave in the wind. Name the biggest one. How much of the picture's width and height does it cover (percent)? Would somebody who describes this picture in one short sentence name it? Is it stretched tight or lying over something (then it would not wave)?
Answer with only JSON: {"biggest": "a few words", "width": 0, "height": 0, "in_the_sentence": true or false, "free": true or false, "how_many_like_it": 1}"""
def one(r):
    f = f'raw/big/{r}.jpg'; Image.open(rooms.base(r)).convert('RGB').resize((1200, 675)).save(f)
    for _ in range(3):
        try: return r, json.loads(re.search(r'\{.*\}', read_haiku([f], Q, 'You look at pictures exactly.'), re.S)[0])
        except Exception as e: x = repr(e)[:90]
    return r, x
if __name__ == '__main__':
    q = json.load(open('quest.json'))
    with X(8) as ex:
        for r, d in ex.map(one, A): print(r, q[r]['name'], '|', d if isinstance(d, str) else (d['biggest'], f"{d['width']} x {d['height']}", 'subject' if d['in_the_sentence'] else '-', 'free' if d['free'] else 'TIGHT', d['how_many_like_it']))
