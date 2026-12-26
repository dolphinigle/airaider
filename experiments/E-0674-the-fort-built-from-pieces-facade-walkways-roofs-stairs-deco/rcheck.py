"""A tier's finished roofs beside the top of its concept picture, read by Haiku: python3 rcheck.py 5 c-5s [c-4s ...]"""
import sys, os; sys.path.insert(0, '.'); import look as L, concept; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
t = int(sys.argv[1]); C = Image.open(f'../../docs/img/concept-art/hold/tiers/fort-T{t}.jpg').convert('RGB'); C = C.crop((60, 0, 1960, 400)).resize((1400, 295)); A = concept.T[t]['roofs']
def f(i):
    im = Image.open(f'raw/pics/t{t}-{i}.png').convert('RGB'); w = 'Three roofs: '+'; '.join(A[k][1] for k in ('c-1b', 'l-1b', 'v-1b')) if 's-1b' in i else A[i[:-1]][1]
    return i, L.ask([C, im], f'Picture 1: the roofs of a fort in its concept picture. Picture 2: a separate roof drawn for that fort on magenta; wanted: "{w}". Answer each in a few words: (1) is what was wanted there, all of it? (2) same materials and colours as picture 1? what differs? (3) any stag, antlers, animal, shield, crest, flag or banner? (4) any open terrace, balcony or tower top without a floor or without a wall behind it, or magenta seen THROUGH the building? (5) is the bottom edge one straight level line, with brackets only under the free ends? (6) anything pink or purple on it, cut off at the picture\'s top, crooked, or doubled? (7) how pretty, 0-10?').strip().replace('\n', ' ')
with X(6) as p:
    for i, r in p.map(f, sys.argv[2:]): print('==', i, r[:1100])
