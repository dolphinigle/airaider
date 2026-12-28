"""Every job of the second search (jobs2/cand.txt: group|job|regex|where it comes from) counted over the whole cast. NAME = the person's own title; TEXT = title, body text, story, kit. python3 -B jobs2/match.py"""
import os,sys,re,json,io,contextlib
os.environ['ROUND']=os.environ.get('ROUND','x'); H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/..')
import census as C
ppl={}
for (t,i),x in C.R.items():
    ppl[t+' '+i]=dict(name=x['name'].lower(),text=' '.join(str(x.get(k) or '') for k in ('name','before','twist','kit','look')).lower(),kind=C.kind((t,i)),g='f' if '-woman/' in i else 'm')
out=[]
for l in open(H+'/cand.txt'):
    if not l.strip() or l[0]=='#': continue
    grp,job,rx,src=[s.strip() for s in l.rstrip('\n').split('|')[:1]+[l.split('|')[1]]+['|'.join(l.rstrip('\n').split('|')[2:-1])]+l.rstrip('\n').split('|')[-1:]]
    r=re.compile(r'\b(?:'+rx+')',re.I); n=[k for k,p in ppl.items() if r.search(p['name'])]; t=[k for k,p in ppl.items() if r.search(p['text']) and k not in n]
    c=lambda L,k,g:sum(ppl[i]['kind']==k and ppl[i]['g']==g for i in L)
    d=dict(group=grp,job=job,src=src,name=n,text=t,mm=c(n,'merc','m'),mw=c(n,'merc','f'),th=sum(ppl[i]['kind']!='merc' for i in n)); out.append(d)
json.dump(out,open(H+'/match.json','w'),indent=0)
if __name__=='__main__':
    print(len(ppl),'people',len(out),'jobs')
    for d in out: print(f"{d['group'][:4]} {d['job']}: mercs {d['mm']}/{d['mw']} thralls {d['th']} mentioned {len(d['text'])}")
