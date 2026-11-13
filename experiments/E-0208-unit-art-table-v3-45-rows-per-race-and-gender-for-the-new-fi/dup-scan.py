# E-0208 near-duplicate scan within a gender across all races: twist (persona) and clothing word overlap (Jaccard).
# python3 dup-scan.py  -> dup-scan.json (candidate pairs for the readers; a lexical hint, not a verdict)
import json,glob,re,itertools,os
here=os.path.dirname(os.path.abspath(__file__))
STOP=set("a an the and or of to in on his her he she who with for by at as is are it its into from every each one their them him that than then but not no all any own off out up over under low high long short wide open tied laced".split())
toks=lambda s:{w for w in re.findall(r"[a-z]+",s.lower()) if w not in STOP and len(w)>2}
out={}
for g in ['man','woman']:
  rows=[(os.path.basename(f).split('-')[0],r) for f in sorted(glob.glob(os.path.join(here,'table',f'*-{g}.json'))) for r in json.load(open(f))]
  for field,th in (('twist',0.2),('clothing',0.3)):
    pairs=[]
    for (ra,a),(rb,b) in itertools.combinations(rows,2):
      ta,tb=toks(a[field]),toks(b[field])
      if not ta or not tb: continue
      j=len(ta&tb)/len(ta|tb)
      if j>=th: pairs.append({'score':round(j,2),'a':f"{ra}-{g}/{a['key']}",'a_text':a[field],'b':f"{rb}-{g}/{b['key']}",'b_text':b[field]})
    out[f'{g}-{field}']=sorted(pairs,key=lambda p:-p['score'])
json.dump(out,open(os.path.join(here,'dup-scan.json'),'w'),indent=1)
print({k:len(v) for k,v in out.items()})
