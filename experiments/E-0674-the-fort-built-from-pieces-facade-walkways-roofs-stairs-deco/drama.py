"""How dramatic a roof of tiers 5 and 6 is, read by Haiku beside the old one: python3 drama.py t5-c-5 ..."""
import sys, os; sys.path.insert(0, '.'); import look as L, concept; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
def f(i):
    t = int(i[1]); return i, L.ask([Image.open(f'raw/pics/{i}s.png').convert('RGB')], f'A roof for a palace in a game, on magenta. Wanted: "{concept.T[t]["roofs"][i[3:]][1]}", as dramatic as the Gothic cathedrals of Irithyl of the Boreal Valley in Dark Souls 3. In a few words each: (1) is all that was wanted there? where along the width is the highest spire (percent), and how high is it against the average roofline? (2) is it asymmetric? (3) how dramatic and Irithyl-like is the silhouette, 0-10, and what would raise it? (4) stag, animal, flag, crest? (5) an open terrace without a floor, a floating part, magenta seen through a solid part, anything cut off at the picture edge? (6) bottom edge one straight level line, brackets only at the free ends? (7) pink or purple on it? (8) how pretty, 0-10?').strip().replace('\n', ' ')
with X(6) as p:
    for i, r in p.map(f, sys.argv[1:]): print('==', i, r[:1000])
