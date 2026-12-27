"""python3 scenelook.py <still.png> ...   a cheap look for faults in stills of the moving scene, all at once"""
import sys, look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
Q = 'A still from a 2D game: a cut-open fort (or only its gate, or no fort) stands in a landscape made of layers. Answer in short numbered lines. 1. Any strip of sky, hole or empty gap INSIDE the land, or a hard straight line across it? Where? 2. Any pink or magenta rim or dots? 3. Does anything float, or is anything cut off with a straight edge? 4. Does the ground meet the fort floor cleanly, and does the footpath start at the gate? 5. Anything else that looks like a mistake? Say "none" where there is none.'
with T(5) as e:
    for f, r in zip(sys.argv[1:], e.map(lambda f: K.L.ask([Image.open(f).convert('RGB')], Q), sys.argv[1:])): print('==', f.split('/')[-2], f.split('/')[-1], r[:900], flush=True)
