"""reword.py: ch(table, job, new sentence) puts a plainer sentence into the table"""
import json
def ch(t,k,n):
    p=f'table/{t}.json'; s=open(p).read(); a=json.dumps(next(x for x in json.loads(s) if x['job']==k)['picture'],ensure_ascii=False); assert s.count(a)==1; open(p,'w').write(s.replace(a,json.dumps(n,ensure_ascii=False)))
