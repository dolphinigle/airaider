"""The first-glance test (D-1103, the designer on the Embassy): a drawn room shrunk to how it looks in the zoomed-out fort, and Haiku says what room it is, not knowing.  python3 glance.py <pic.webp|png> ..."""
import sys, glob; sys.path.insert(0, glob.glob('../E-0674-*')[0]); import look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
def one(f): im = Image.open(f).convert('RGB').resize((200, 100), Image.LANCZOS).resize((800, 400), Image.BICUBIC); return f.split('/')[-1]+'\n  '+L.ask([im], 'One room of a fantasy fort in a video game, seen from very far away, so it is blurry. In one line: which one thing do you notice first, and what kind of room is this? Give your best guess of the room, then a second guess. Then: how sure, 1 to 10?').replace('\n', ' ')
if __name__ == '__main__':
    with X(5) as x: [print(q) for q in x.map(one, sys.argv[1:])]
