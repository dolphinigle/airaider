#!/usr/bin/env python3
"""E-0676, the skills demo: Haiku's touch points (points.py) for every curio that has none yet, on the picture as it stands in the scene -> raw/cuts/d3-<id>a.png + .points.json. points3.py [id ..]"""
import os, sys, points, stills as S
from concurrent.futures import ThreadPoolExecutor
def old(id): return f"raw/cuts/{id}a.points.json" if '-c' in id else f'raw/cuts/{id}-1a.points.json'
def laid(id):   # True if the scene's picture is not just the cut one made smaller
    a, c = S.layout(id)[0], S.cut(id, 'a'); k = S.H * .45 * S.HT[id] / c.height; r = c.resize((round(c.width * k), round(c.height * k)), S.Image.LANCZOS); return a.size != r.size or a.tobytes() != r.tobytes()
def file(id): return old(id) if os.path.exists(old(id)) and not laid(id) else f'raw/cuts/d3-{id}a.points.json'
def make(id):
    if os.path.exists(file(id)): return f'{id}: has points'
    S.layout(id)[0].save(f'raw/cuts/d3-{id}a.png')
    for n in range(2):
        try: return points.read(f'd3-{id}a', S.CUR[id][0]['name'])
        except Exception as e: err = e
    return f'{id}: FAILED {err}'
if __name__ == '__main__':
    with ThreadPoolExecutor(8) as ex: print(*ex.map(make, sys.argv[1:]), sep='\n')
