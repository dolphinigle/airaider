"""E-0625: after `save`: counts, and any odd horn left in the table or the splash lines"""
import json,glob,re
s=open('heads.py').read(); ODD=re.search(r'ODD = r"(.*?)"\n',s)[1]
R={x['id']:x for f in glob.glob('../E-0564*/tables/dragonkin-man/rows/*.json') for x in json.load(open(f))}; L={x['id']:x for f in glob.glob('../E-0620*/dragonkin-man-*/batches/*.json') for x in json.load(open(f))}
print(len(R),len(L),'wings',sum('wings' in x for x in R.values()),sum('; wings:' in x['look'] for x in L.values()),'trex',sum('yranno' in x['look'] for x in L.values()))
keep=('single-weapon-2','frost-1','thrall-artistry-3')
for n,g in(('face',lambda i:R[i]['face']),('look',lambda i:L[i]['look'].split('; wings')[0]),('pose',lambda i:L[i]['pose']),('faces',lambda i:'; '.join(L[i]['faces']))):
    b=[(i,c.strip()) for i in R for c in re.split(r'[,;]',g(i)) if re.search('horn|antler',c) and re.search(ODD,c,re.I) and i not in keep and not re.search('hair|mane|crown|tuft|growing', c) and 'no horns' not in c]
    print(n,len(b),b[:22])
for i in('firearm-2','alchemy-1','polearm-3','negotiation-4'): print(i,R[i]['bulge'],'|',L[i]['look'])
