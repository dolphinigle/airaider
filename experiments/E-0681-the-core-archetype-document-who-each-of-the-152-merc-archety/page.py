"""docs/design/archetypes.md -> raw/page/index.html (what the designer reads) and archetypes.json beside it for the writers."""
import re,json,html,pathlib
H=pathlib.Path(__file__).resolve().parent; R=H.parents[1]
t=(R/'docs/design/archetypes.md').read_text(); G=[]; cur=None
for l in t.splitlines():
    if l.startswith('## '): g=l[3:]; G.append([g,[]]); cur=None
    elif l.startswith('### '):
        m=re.match(r'### (.+?)(?: \((man|woman) only\))?$',l); cur=dict(n=m[1],g=m[2] or '',s=[]); G[-1][1].append(cur)
    elif cur is not None:
        if m:=re.match(r'\*\*(Who|Talks|Apart from):\*\* (.+)',l): cur[{'Who':'w','Talks':'t','Apart from':'a'}[m[1]]]=m[2]
        elif m:=re.match(r'- ([^:]+): "(.+)"$',l): cur['s'].append([m[1],m[2]])
G=[g for g in G if g[1]]
n=sum(len(g[1]) for g in G); assert n==182 and all(len(a['s'])==6 and a['w'] and a['t'] for g in G for a in g[1]),n
(H/'archetypes.json').write_text(json.dumps({('thrall: ' if g[0].startswith('Thralls') else '')+a['n']:dict(kind='thrall' if g[0].startswith('Thralls') else 'merc',who=a['w'],talks=a['t'],apart=a.get('a',''),gender=a['g'] or 'any',family=g[0],lines=dict(a['s'])) for g in G for a in g[1]},ensure_ascii=False,indent=1))
# the third button: what the coverage reader found missing (coverage.md part b), Claude's picks marked
c=(H/'coverage.md').read_text(); c=c[c.index('## (b)'):c.index('## (c)')]; mi,th=c.split('### Thralls'); PICK=[{1,2,3,4,5,6,7,8,9,10,11,12,14,15},{1,2,3,6,7,14}]; MISS=[]
for i,part in enumerate((mi,th)):
    L=[]
    for b in re.split(r'\n\*\*(?=\d+\. )',part)[1:]:
        k,nm=re.match(r'(\d+)\. (.+?)\*\*',b).groups(); q=lambda x:(re.search(rf'- {x}: (.+)',b) or [0,''])[1]
        L.append(dict(n=re.sub('^The ','',nm),w=q('What'),t=q('Talks'),k=q('Known from'),a=q('Nearest we have, and why not enough'),p=int(k) in PICK[i]))
    if i: L.append(dict(n='tsundere',w='Glad you came, and would rather bite their tongue off than say so.',t='Snappy, then flustered: "It\'s not that I waited for you, master."',k='The best-known anime type of all; the mercs have it',a='Defiant (means it), Devoted (says it).',p=True))
    MISS.append([['For mercs','For thralls'][i],L])
assert [len(x[1]) for x in MISS]==[30,14],[len(x[1]) for x in MISS]
o=H/'raw/page'; o.mkdir(parents=True,exist_ok=True)
(o/'index.html').write_text((H/'page.html').read_text().replace('/*MISS*/',json.dumps(MISS,ensure_ascii=False).replace('</','<\\/')).replace('/*DATA*/',json.dumps(G,ensure_ascii=False).replace('</','<\\/')))
print(n,'archetypes',len(G),'families',(o/'index.html').stat().st_size)
