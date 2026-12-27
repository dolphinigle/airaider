"""python3 ruler.py <id> ...   the tallest single plants at the left, the middle and the right, in persons (a cheap look with a ruler)"""
import sys, scale as S, look as K; from concurrent.futures import ThreadPoolExecutor as T
J = [(v, x) for v in sys.argv[1:] for x in ((0, 760), (780, 1540), (1572, 2332))]
q = 'A game meadow. Red bar = a grown person, yellow bar = a floor of a house, both on the front edge. In ONE line, numbers only, in persons: tallest single flower, tallest bush, tallest boulder, front grass. Then one line: anything clearly too tall next to a person?'
with T(3) as e: [print('--', v, x, r[:420].replace(chr(10), ' ')) for (v, x), r in zip(J, e.map(lambda j: K.L.ask([S.crop(f'raw/pics/{j[0]}.png', *j[1])], q), J))]
