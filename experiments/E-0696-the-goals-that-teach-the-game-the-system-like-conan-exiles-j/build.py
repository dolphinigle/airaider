# python3 build.py: checks data.py against the feature list and writes raw/page/index.html from page.html
import json,collections
from data import *
F=[l.split(' | ')[0] for l in open('features/features-design.md') if l.count(' | ')>=4 and not l.startswith('Line') and not l.startswith('Format')]
U=[x for p in P for x in p[4]]+[x for r in REST for x in r[2]]
c=collections.Counter(U); bad=[x for x in c if x not in F]; twice=[x for x in c if c[x]>1]; miss=[x for x in F if x not in c]
print(len(F),'features; not placed:',miss,'; twice:',twice,'; unknown:',bad)
ids={p[0] for p in P}; assert all(p[3] in ids or p[3]=='' for p in P); print(len(P),'paths',collections.Counter(p[0][0] for p in P)); assert not(miss or twice or bad)
s=open('page.html').read(); s=s.replace('/*DATA*/','const FAM=%s,P=%s,REST=%s'%tuple(json.dumps(x,ensure_ascii=False) for x in (FAM,P,REST))); open('raw/page/index.html','w').write(s)
