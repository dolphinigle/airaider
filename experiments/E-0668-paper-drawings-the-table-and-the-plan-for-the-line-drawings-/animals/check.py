import re,json,subprocess,sys
J={}; dup=[]
def put(n,v,race='',why=''):
    k=n.strip()
    if k.lower() in J: dup.append(k)
    else: J[k.lower()]=(k,v,race,why)
W=dict(S='small or plain, nothing to look at when drawn big',G='gross or creepy',C='comic or homely, not one to be proud of',K='few would know it at a glance',H='part human',M='several heads or mixed-up parts, unreadable in faint lines',U='lives by its colours, plain in one ink')
for l in open('judge.txt'):
    l=l.strip()
    if not l or l[0]=='#': continue
    h,b=l.split('|',1)
    if h=='ADD':
        for x in re.split(r';(?=[A-Z])',b): n,r,w=x.split('=',2); put(n,'add',r,w)
        continue
    for x in b.split(';'):
        x=x.strip()
        if not x: continue
        if h=='IN': n,r=x.split('='); put(n,'in',r)
        elif h=='OUT': n,c=x.split('='); put(n,'out','',W[c])
        elif h=='NO:L': n,o=x.rsplit(':',1); put(n,'no','','looks like the '+o.replace('the ',''))
        elif '=L:' in x: n,o=x.split('=L:'); put(n,'no','','looks like the '+o)
        else: put(x,'no','',W[h[3:]])
o=subprocess.run(['python3','-I','names.py'],capture_output=True,text=True).stdout
nm=o.split('\n')[0].split(' ',2)[2].split('; '); nat=[l for l in o.split('\n') if l.startswith('NAT')][0].split(' ',2)[2].split('; ')
def norm(x): return re.sub(r'(See |See$|Also).*','',x).replace('/wild pig','').strip().lower()
A=[n for n in nm if 'colspan' not in n and not re.search(r'(idae|inae|ichthyes|^Aves$|^Cetacea$|Scientific)',n)]
print('names',len(A),'missing',[n for n in A if norm(n) not in J]); print('nat missing',[n for n in nat if n.lower() not in J]); print('dup',dup)
import collections; print(len(J),collections.Counter(v[1] for v in J.values()))
json.dump(list(J.values()),open('judged.json','w'),ensure_ascii=False)
