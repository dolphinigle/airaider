"""some.py <part> <key ...>: cuts these bars and writes their measures to raw/cut/part-<part>.json; join.py puts the parts together."""
import sys, json, cut
cut.out.clear()
for k in sys.argv[2:]: cut.cut(k)
json.dump(cut.out, open(f'raw/cut/part-{sys.argv[1]}.json', 'w'))
