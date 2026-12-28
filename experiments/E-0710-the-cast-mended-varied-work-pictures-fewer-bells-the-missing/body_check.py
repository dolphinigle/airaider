"""The tables against body/final.json, read fresh"""
import os,sys; os.environ['ROUND']='x'; sys.argv=['x']
from census import *
F=json.load(open(S+'/wt-thralls/experiments/E-0710-the-cast-mended-varied-work-pictures-fewer-bells-the-missing/body/final.json')); K={k[1]:k for k in R}; print(len(R),len(A))
for g in('woman','man'):
    for t in(False,True): c=collections.Counter(R[k]['body'] for k in R if f'-{g}/' in k[1] and ('/thrall-' in k[1])==t); print(g,'thrall' if t else 'merc',sum(c.values()),dict(c.most_common()))
bad=[i for i,x in F['change'].items() if R[K[i]]['body']!=x['body'] or R[K[i]]['bodyText']!=x['row']['bodyText'] or R[K[i]]['clothes']!=x['row']['clothes']]; print('row wrong',bad[:5]); bad=[i for i,x in F['change'].items() if x['sprites'] and (A.get(('O',i)) or A.get(('N',i)) or {}).get('who')!=x['sprites'].get('who')]; print('who wrong',len(bad),bad[:5])
M=json.load(open(S+'/wt-thralls/experiments/E-0710-the-cast-mended-varied-work-pictures-fewer-bells-the-missing/mature20/plan.json')); print('new women with lines',sum(bool((A.get(K[x['id']]) or {}).get('who')) for x in M),[R[K[x['id']]]['name'] for x in M][:4])
