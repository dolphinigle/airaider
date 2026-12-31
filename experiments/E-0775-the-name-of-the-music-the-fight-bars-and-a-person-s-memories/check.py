"""Haiku looks at the screenshots of look.mjs, four at once."""
import sys; sys.path.insert(0,'../../tools')
from art_vision import read_haiku
from concurrent.futures import ThreadPoolExecutor as T
S='You are a senior game interface artist. Be blunt and concrete. Under 110 words.'
A='The colour of each entry\'s border tells its rarity: grey, green, blue, purple, gold. A game screen: a person at the left, a paper page "Memories" at the right (judge only the paper). '
Q={'m-3':A+'It tells one year week by week. Is it easy to read at a glance? Can the border colours be told apart at a glance? Name anything overlapping, cut, misaligned, badly cropped (faces cut?), or ugly, and the one change that would help most.',
'm-best':A+'The tab "Greatest". Same questions.',
'm-menu':A+'A filter menu is open. Is the menu clear, does anything overlap badly or get cut?',
'm-filter':A+'Three filters are set. Is it clear which are on? Anything cut or misaligned?',
'm-open':A+'A story is opened. Anything cut, ugly or hard to read?',
'phone':'The paper page alone on a phone. Is it readable, anything cut?'}
with T(4) as t:
    for k,r in zip(Q,t.map(lambda k:read_haiku([f'raw/look-{k}.png'],Q[k],S),Q)): print('==',k,'\n',r)
