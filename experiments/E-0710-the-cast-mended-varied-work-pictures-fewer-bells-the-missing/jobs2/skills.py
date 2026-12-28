"""Every skill's mercs and thralls with their titles. python3 -B jobs2/skills.py -> raw/skills.json {skill:{'merc':[[id,name,twist]],'thrall':[...]}}"""
import os,sys,json,re,collections; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/..'); os.environ['ROUND']='x'
import census as C
D=collections.defaultdict(lambda:{'merc':[],'thrall':[]})
for (t,i),x in sorted(C.R.items(),key=lambda k:k[0][1]):
    g=re.sub(r'-\d+$','',i.split('/')[1]); th=g.startswith('thrall-') or t=='N'; D[g.replace('thrall-','')]['thrall' if th else 'merc'].append([i,x['name'],x['twist']])
json.dump(D,open(H+'/../raw/skills.json','w'))
for s,v in sorted(D.items()): print(s,len(v['merc']),len(v['thrall']),end='; ')
