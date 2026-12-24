"""The people's drawn size against the asked one, the three found together (norm.find).  python3 size.py <name> ..."""
import sys, norm
from concurrent.futures import ProcessPoolExecutor
with ProcessPoolExecutor(3) as ex:
    for r, (m, k, x, y) in zip(sys.argv[1:], ex.map(norm.find, sys.argv[1:])): print(f'{r}: {k:.0%} of the asked size, shift {x:+.0f}/{y:+.0f}, match {m:.2f}')
