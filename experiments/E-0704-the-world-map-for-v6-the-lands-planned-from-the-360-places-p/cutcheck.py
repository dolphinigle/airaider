"""cutcheck.py: is a landmark's picture its own ground? lists every landmark of which less than 75 % of the middle is"""
import json, numpy as np
D = json.load(open('raw/plan/demo.json'))['p']; M = json.load(open('raw/plan/map.json')); z = np.load('raw/plan/map.npz'); n = 0
for i, b in ((int(k), v) for k, v in M['box'].items()):
    y, x = np.mgrid[int(b[1] * 10):min(900, int(b[3] * 10)), max(0, int(b[0] * 10)):min(1600, int(b[2] * 10))]; e = ((x / 10 - (b[0] + b[2]) / 2) / ((b[2] - b[0]) / 2)) ** 2 + ((y / 10 - (b[1] + b[3]) / 2) / ((b[3] - b[1]) / 2)) ** 2 < .7; f = (z['ids'][y, x] == i + 1)[e].mean()
    if f < .75: n += 1; print('cut', i, D[i]['n'], round(float(f), 2))
print(n, 'of', len(M['box']), 'cut')
