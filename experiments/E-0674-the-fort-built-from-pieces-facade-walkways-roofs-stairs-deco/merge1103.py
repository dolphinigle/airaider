import glob,re
f=glob.glob('docs/decisions/D-1103*')[0]; s=open(f).read(); m=re.search(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n?',s,re.S)
P=re.split(r'\n(?=\d{4}\. \*\*)','\n'+m[1].strip('\n')+'\n'+m[2].strip('\n')); P=[p.strip('\n') for p in P if p.strip()]
T={}; [T.setdefault(p[:4],set()).add(p) for p in P]; print('SAME POINT, TWO TEXTS, the upstream one kept, put yours back by hand:',[k for k in T if len(T[k])>1])
seen=set(); P=[p for p in P if not (p[:4] in seen or seen.add(p[:4]))]   # the same point on both sides: the upstream text, which comes first, wins
n=[int(re.match(r'\d+',p)[0]) for p in P]
s=s[:m.start()]+'\n\n'.join(p for _,p in sorted(zip(n,P)))+'\n'+s[m.end():]; assert '<<<<<<<' not in s; open(f,'w').write(s); print(sorted(n))
