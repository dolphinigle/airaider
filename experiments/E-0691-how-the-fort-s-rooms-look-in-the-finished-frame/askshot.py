"""Haiku reads the page's screenshots: python3 askshot.py "<question>" <raw/shots name> ..."""
import sys, glob, os; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../E-0674-*')[0]); import look as L
from concurrent.futures import ThreadPoolExecutor as X
q = sys.argv[1]
with X(4) as x: [print('==', f, a) for f, a in zip(sys.argv[2:], x.map(lambda f: L.ask([f'{H}/raw/shots/{f}.png'], q), sys.argv[2:]))]
