"""Haiku reads the close views of nearby.mjs: python3 neark.py "<question>" picture ..."""
import sys, os; sys.path.insert(0, '.'); import look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
def f(n): im = Image.open(n).convert('RGB'); W, H = im.size; return n, L.ask([im.crop((0, 0, W, round(H*.8))).resize((1500, round(1500*H*.8/W)))], sys.argv[1]).replace('\n', ' ')
with X(5) as p:
    for n, r in p.map(f, sys.argv[2:]): print('==', os.path.basename(n), r[:1000])
