"""Is the sprite table whole, and who still has no sheet? python3 -B sheetcount.py"""
from census import *
import collections
ME='/tmp/claude-1000/s/949761096634/scratchpad/wt-thralls/experiments'; NEED=('who','idle','sad','leisure','rest','talk','angry','surprised','torn','celebrate','a','b','windup','attack','carry','swing','grip')
C=collections.Counter(); E=[]
for k in R:
    C['people',kind(k)]+=1; x=A.get(k)
    if not x: C['no lines at all',kind(k)]+=1; E.append(k[1]); continue
    m=[f for f in NEED if not x.get(f)]
    if m: C['a line missing',kind(k)]+=1; E.append((k[1],m))
print(C); print(E[:20],len(E))
