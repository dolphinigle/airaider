"""Is the room known at a glance, zoomed out? python3 thumb.py <slug> ...: Haiku names each finished room at 200 x 100 without being told, then looks at the full one"""
import sys, glob, os; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H+'/../E-0674-*')[0]); import look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
T = os.environ.get('TMPDIR', '/tmp/claude-1000/s/986768924743/scratchpad')
def tiny(s): p = f'{T}/tiny-{s}.png'; Image.open(f'{H}/raw/shots/{s}-demo.webp').convert('RGB').resize((200, 100), Image.LANCZOS).save(p); return p
A = 'A tiny picture of one room of a fantasy fort. In at most 30 words: which kind of room is it (first guess, second guess), and which thing tells you?'
B = 'A game room with two cartoon people and a statue bust placed in it. In at most 80 words: 1 biggest thing, % of width and height, colors, clear in view? 2 does anybody stand on or in a thing? 3 does the furniture fit the people? 4 what lies behind the room? 5 any painted person, letters, ceiling beams? 6 faults.'
if __name__ == '__main__':
    with X(5) as x:
        a = [x.submit(L.ask, [tiny(s)], A) for s in sys.argv[1:]]; b = [x.submit(L.ask, [f'{H}/raw/shots/{s}-demo.webp'], B) for s in sys.argv[1:]]
        for s, p, q in zip(sys.argv[1:], a, b): print('==', s, '\n TINY:', p.result().replace('\n', ' ')[:300], '\n FULL:', q.result().replace('\n', ' ')[:750])
