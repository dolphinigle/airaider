import json,re,collections as C,sys
R='table/final/'
F=[json.loads(l) for l in open(R+'four.jsonl')];O=[json.loads(l) for l in open(R+'one.jsonl')];P=[json.loads(l) for l in open(R+'fame.jsonl')]
rows=[l.rstrip('\n').split('\t') for l in open('../'+[d for d in __import__('os').listdir('..') if d.startswith('E-0648')][0]+'/today.tsv')][1:]
V5=[r[0] for r in rows]; TIER={r[0]:r[1:4] for r in rows}
# v6 pairs from place-art.md
V6={}
for l in open('../../docs/design/place-art.md'):
    c=[x.strip() for x in l.split('|')]
    if len(c)>8 and c[2].startswith('**') and c[5].startswith('**'): V6[c[1]]=(c[2].strip('*'),c[5].strip('*'),[x.strip('*') for x in c[2:8]])
def parts(e): return e.get('when',[])+e.get('does',[])
def link(e):
    L=set()
    for w in parts(e):
        x=w.get('b') if w['t']=='switch' else w.get('is') if w['t'] in('job','building','opens','output') else None
        if x: L|={b for b in V5 if b.lower()==x}
    t=e.get('thing') or ''
    for b in V5:
        if t==b or t.startswith(b+':'): L.add(b)
    return L
def named(t): return {b for b in V5 if re.search(r"(?<![A-Za-z])"+re.escape(b)+r"(?![A-Za-z])",t)}
def cards(e): return e.get('cards') or [e]
