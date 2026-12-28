import sys,os,json,re; sys.argv=['x']
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from work_all import R,A,trade
ST=lambda i:re.sub(r'^thrall-','',re.sub(r'-\d+$','',i.split('/')[1])); RG={'bow','crossbow','throwing','firearm','ranged-unorthodox','ranged'}
P=json.load(open(H+'/raw/plan.json')); u=set(P['ready']+P['splash']); fix={'elf-man/melee-natural-or-beast-2','wolfkin-woman/polearm-4','southerner-woman/two-handed-graceful-4','northerner-man/dual-wield-3'}
h=[k[1] for k in A if k[1] in u and (ST(k[1]) in RG or trade(k) in('mage','priest','marksman','overseer') or (re.search(r'\b(beast|hound|wolf|bear|panther|tiger|fox|owl|hyena|lion|boar|stag)\b',A[k]['a']+A[k]['b']) and 'natural-or-beast' in k[1]))]
json.dump(sorted(set(h)|fix),open(H+'/raw/hold.json','w')); print(len(h),'held of',len(u))
