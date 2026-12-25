"""Where does everybody stand? People inside shelves, walls, tables. python3 stand.py PNG .. (three looks each)"""
import json, os, re, sys, base64, io
F = sys.argv[1:]; sys.argv = [sys.argv[0], 'verify-io', '1', '1', 'x']; os.environ.update(V='hands', TURNS='1')
import deform as D
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
Q = '''A fantasy game illustration. For the main people and for every person further back: what are they standing or sitting on, and is there room for a body there? A mistake is a person whose body is inside or passes through a shelf, wall, table or other thing, stands where there is no floor, or sits in a shelf like goods. Standing behind or between things with floor to stand on is fine.
Answer with one JSON line only: {"people": [["who, 3 words", "where the body is, at most 10 words", "fine"|"impossible"]], "mistake": "none, or what and where in at most 25 words"}'''
def look(p):
    b = io.BytesIO(); Image.open(p).convert('RGB').save(b, 'JPEG', quality=90); r = D.ask([dict(type='image', source=dict(type='base64', media_type='image/jpeg', data=base64.b64encode(b.getvalue()).decode())), dict(type='text', text=Q)])['result']
    return p, json.loads(re.search(r'\{.*\}', r, re.S)[0])
with ThreadPoolExecutor(9) as ex:
    for p, a in ex.map(look, sorted(F*3)): print(os.path.basename(p), '|', a['mistake'], '|', [x[:2] for x in a['people'] if x[2] != 'fine'], flush=True)
