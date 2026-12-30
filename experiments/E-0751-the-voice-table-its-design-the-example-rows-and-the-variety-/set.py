"""python3 set.py FILE: rows `name|him or =|her or =` (age / keywords / personality) into keywords.txt"""
import sys
f='keywords.txt'; L=open(f).read().splitlines(); R={l.split(' | ')[0]:i for i,l in enumerate(L) if l[0]!='#'}
def pers(c): return c.split(' / ')
for x in open(sys.argv[1]).read().splitlines():
    k,m,w=[y.strip() for y in x.split('|')]; p=[y.strip() for y in L[R[k]].split('|')]; assert 'accepted' not in (p[1] if m!='=' else '')+(p[2] if w!='=' else ''),k
    if p[1] and p[2] and p[2]!='accepted' and p[2].endswith('/ ='): p[2]=p[2][:-1]+pers(p[1])[2]
    if m!='=': p[1]=m
    if w!='=': p[2]=w
    if p[1] not in ('','accepted') and p[2] not in ('','accepted') and pers(p[1])[2]==pers(p[2])[2]: p[2]=' / '.join(pers(p[2])[:2]+['='])
    L[R[k]]=' | '.join(p)
open(f,'w').write('\n'.join(L)+'\n')
