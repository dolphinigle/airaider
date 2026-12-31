"""Haiku looks at look.mjs's pictures, all at once."""
import sys; sys.path.insert(0,'../../tools')
from art_vision import read_haiku
from concurrent.futures import ThreadPoolExecutor as T
S='You are a senior web designer. Be blunt and concrete. Under 80 words.'
Q='A page that explains a game feature to the game designer, who must settle two lists. Is it easy to read? Name anything overlapping, cut off, misaligned or ugly.'
K=['how-1240','homes-1240','jobs-1240','write-1240','how-390','jobs-390']
with T(4) as t:
    for k,r in zip(K,t.map(lambda k:read_haiku([f'raw/look-{k}.png'],Q,S),K)): print('==',k,'\n',r)
