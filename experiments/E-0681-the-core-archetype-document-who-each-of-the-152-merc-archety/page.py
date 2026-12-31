"""docs/design/archetypes.md -> raw/page/index.html (what the designer reads) and archetypes.json beside it for the writers."""
import re,json,html,pathlib
H=pathlib.Path(__file__).resolve().parent; R=H.parents[1]
t=(R/'docs/design/archetypes.md').read_text(); G=[]; cur=None
for l in t.splitlines():
    if l.startswith('## '): g=l[3:]; G.append([g,[]]); cur=None
    elif l.startswith('### '):
        m=re.match(r'### (.+?)(?: \((.+) only\))?$',l); cur=dict(n=m[1],g=m[2] or '',s=[]); G[-1][1].append(cur)
    elif cur is not None:
        if m:=re.match(r'\*\*(Who|Talks|Apart from):\*\* (.+)',l): cur[{'Who':'w','Talks':'t','Apart from':'a'}[m[1]]]=m[2]
        elif m:=re.match(r'\*\*Voice, (him|her):\*\* (.+?)\\?$',l): cur.setdefault('v',{})[{'him':'man','her':'woman'}[m[1]]]=m[2]
        elif m:=re.match(r'- ([^:]+): "(.+)"$',l): cur['s'].append([m[1],m[2]])
G=[g for g in G if g[1]]
n=sum(len(g[1]) for g in G); assert n==196 and all(len(a['s'])==6 and a['w'] and a['t'] for g in G for a in g[1]),n
(R/'tools/pools/archetypes.json').write_text(json.dumps({('thrall: ' if g[0].startswith('Thralls') else '')+a['n']:dict(kind='thrall' if g[0].startswith('Thralls') else 'merc',who=a['w'],talks=a['t'],apart=a.get('a',''),gender=a['g'] or 'any',family=g[0],lines=dict(a['s']),voice=a.get('v',{})) for g in G for a in g[1]},ensure_ascii=False,indent=1))
# the third button: the newest ones, for the designer's look (points 2774, 2776)
NEW={'country soul','beast friend','reformed villain','chatterbox','hothead','envious one','soft-hearted sellsword','outsider','empty one','ancient one','crybaby','bard','bimbo','Oathbound','Repentant','Seasoned','Protector','Snitch'}
for g in G:
    for a in g[1]: a['x']=a['n'] in NEW
assert sum(a['x'] for g in G for a in g[1])==18
# the fourth button: the proposed changes, each beside the text as it is now
AT={('thrall: ' if g[0].startswith('Thralls') else '')+a['n']:a for g in G for a in g[1]}; PROP=[]
for l in t[t.index('## Proposed changes'):].splitlines() if '## Proposed changes' in t else []:
    if m:=re.match(r'\*\*(.+)\*\*$',l): PROP.append([m[1],[]])
    elif l.startswith('| ') and not l.startswith('| Entry'):
        n_,f_,new,why=[x.strip() for x in l.strip('| ').split(' | ')]; a=AT[n_]; K={'Who':'w','Talks':'t','Apart from':'a'}
        old=a.get(K[f_],'') if f_ in K else dict(a['s'])[f_]; assert old!=new,l
        L=PROP[-1][1]
        if not L or L[-1]['n']!=n_: L.append(dict(n=n_,y=why,c=[]))
        L[-1]['c'].append([f_,old,new])
print('proposed',[(x[0],sum(len(y['c']) for y in x[1])) for x in PROP])
o=H/'raw/page'; o.mkdir(parents=True,exist_ok=True)
(o/'index.html').write_text((H/'page.html').read_text().replace('/*PROP*/',json.dumps(PROP,ensure_ascii=False).replace('</','<\\/')).replace('/*DATA*/',json.dumps(G,ensure_ascii=False).replace('</','<\\/')))
print(n,'archetypes',len(G),'families',(o/'index.html').stat().st_size)
