"""One person's arms, counted on the picture and its enlarged halves, three looks each. python3 arms.py "the golden dragon man" ID .. (redraw/)"""
import json, os, re, sys
A = sys.argv[1:]; sys.argv = [sys.argv[0], 'verify-io', '1', '1', 'x']; os.environ.update(V='hands', TURNS='1', PICS='redraw')
import deform as D
from concurrent.futures import ThreadPoolExecutor
Q = f'''One illustration, then its left and right part enlarged. Look only at {A[0]}. List every arm, forearm, sleeve and hand that touches or could belong to him, each on its own, with what it does and where it leaves the body. Do not assume that there are two: count what is painted.
Answer with one JSON line only: {{"parts": ["..."], "arms": number, "hands": number}}'''
def look(i): return i, json.loads(re.search(r'\{.*\}', D.ask([D.pic(i), D.pic(i, (0, 0, .55, 1)), D.pic(i, (.45, 0, 1, 1)), dict(type='text', text=Q)])['result'], re.S)[0])
with ThreadPoolExecutor(12) as ex:
    for i, a in ex.map(look, sorted(A[1:]*3)): print(i, a['arms'], 'arms', a['hands'], 'hands |', ' ; '.join(a['parts'])[:330], flush=True)
